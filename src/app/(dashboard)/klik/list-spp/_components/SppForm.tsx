"use client";

import SppHistoryTimeline from "./SppHistoryTimeline";
import { useExpiredSessionRedirect } from "@/hooks/use-expired-session-redirect";
import type { customerShowType } from "@/data/customer";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { toast } from "sonner";
import { syncStatus } from "../action";
import SppDecisionActions from "./SppDecisionActions";
import SppOverview from "./SppOverview";
import SppUnitTable from "./SppUnitTable";

interface SppFormProps {
  data?: customerShowType;
}

const SppForm = ({ data }: SppFormProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const handleExpiredSession = useExpiredSessionRedirect();
  const units = useMemo(() => data?.units ?? [], [data?.units]);

  useEffect(() => {
    if (!data)
      toast.error("Data Unit tidak ditemukan.", {
        description: "Silakan unduh data lelang terlebih dahulu.",
        id: "unit-data-not-found",
      });
  }, [data]);
  const selectionStorageKey = `spp-unit-selection:${data?.id ?? ""}`;
  const subscribeToSelection = useMemo(
    () => (onStoreChange: () => void) => {
      const onStorage = (event: StorageEvent) => {
        if (event.key === selectionStorageKey || event.key === null) {
          onStoreChange();
        }
      };
      window.addEventListener("storage", onStorage);
      window.addEventListener("spp-unit-selection-change", onStoreChange);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("spp-unit-selection-change", onStoreChange);
      };
    },
    [selectionStorageKey],
  );
  const getSelectionSnapshot = useMemo(
    () => () => {
      try {
        return localStorage.getItem(selectionStorageKey) ?? "[]";
      } catch {
        return "[]";
      }
    },
    [selectionStorageKey],
  );
  const savedSelection = useSyncExternalStore(
    subscribeToSelection,
    getSelectionSnapshot,
    () => "[]",
  );
  const selectedUnitIds = useMemo(() => {
    try {
      const savedIds: unknown = JSON.parse(savedSelection);
      const unitIds = new Set(
        units.map((unit: customerShowType["units"][number]) => unit.id),
      );
      return new Set(
        Array.isArray(savedIds)
          ? savedIds.filter(
              (id): id is number => typeof id === "number" && unitIds.has(id),
            )
          : [],
      );
    } catch {
      return new Set<number>();
    }
  }, [savedSelection, units]);
  const setSelectedUnitIds = (
    next: Set<number> | ((current: Set<number>) => Set<number>),
  ) => {
    const nextSelection =
      typeof next === "function" ? next(selectedUnitIds) : next;
    try {
      localStorage.setItem(
        selectionStorageKey,
        JSON.stringify([...nextSelection]),
      );
    } catch {
      // Ignore storage failures; selection remains unchanged.
    }
    window.dispatchEvent(new Event("spp-unit-selection-change"));
  };
  const selectedUnitCount = units.filter(
    (unit: customerShowType["units"][number]) => selectedUnitIds.has(unit.id),
  ).length;
  const areAllUnitsSelected =
    units.length > 0 && selectedUnitCount === units.length;
  const isSomeUnitSelected = selectedUnitCount > 0 && !areAllUnitsSelected;
  const isPaymentComplete =
    units.every(
      (unit: customerShowType["units"][number]) =>
        unit.payment_status === "LUNAS",
    ) && units.length > 0;

  function toggleUnit(id: number, selected: boolean) {
    setSelectedUnitIds((current) => {
      const next = new Set(current);
      if (selected) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleAllUnits() {
    setSelectedUnitIds(
      areAllUnitsSelected
        ? new Set()
        : new Set(
            units.map((unit: customerShowType["units"][number]) => unit.id),
          ),
    );
  }

  function onSubmit(status: "approved" | "rejected") {
    if (!areAllUnitsSelected) return;

    const values = {
      spp_id: Number(data?.id),
      status,
      alasan: status === "rejected" ? reason : "",
      customer_id: data?.customer_id,
      branch_name: data?.branch_name,
      units: data?.units,
    };

    startTransition(async () => {
      const result = await syncStatus(values);
      if (handleExpiredSession(result)) return;

      if (result.success) {
        try {
          localStorage.removeItem(selectionStorageKey);
        } catch {
          // Navigation still completes when browser storage is unavailable.
        }
        window.dispatchEvent(new Event("spp-unit-selection-change"));
        toast.success(result.message);
        setOpen(false);
        router.push("/klik/list-spp");
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-6">
      <SppOverview data={data} />
      <SppUnitTable
        data={data}
        selectedUnitIds={selectedUnitIds}
        selectedUnitCount={selectedUnitCount}
        areAllUnitsSelected={areAllUnitsSelected}
        isSomeUnitSelected={isSomeUnitSelected}
        toggleUnit={toggleUnit}
        toggleAllUnits={toggleAllUnits}
      />
      <SppDecisionActions
        id_mst_status_spp={data?.id_mst_status_spp}
        isPaymentComplete={isPaymentComplete}
        isPending={isPending}
        areAllUnitsSelected={areAllUnitsSelected}
        open={open}
        onOpenChange={setOpen}
        reason={reason}
        onReasonChange={setReason}
        onSubmit={onSubmit}
      />
      <SppHistoryTimeline items={data?.histories} />
    </div>
  );
};

export default SppForm;

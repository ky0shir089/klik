import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useExpiredSessionRedirect } from "@/hooks/use-expired-session-redirect";
import { selectByadUnit } from "@/data/select";
import type { customerShowType } from "@/data/customer";
import type { UseFormSetValue } from "react-hook-form";
import type { byadSchemaType } from "@/lib/formSchema";

export type ByadUnit = customerShowType["units"][number];

export function useByadUnitFilters(
  branch: string,
  initialBranch: string | undefined,
  setValue: UseFormSetValue<byadSchemaType>,
) {
  const handleExpiredSession = useExpiredSessionRedirect();
  const latestUnitRequestId = useRef(0);
  const [units, setUnits] = useState<ByadUnit[]>([]);
  const [isFetchingUnits, setIsFetchingUnits] = useState(false);
  const [unitDateFrom, setUnitDateFrom] = useState("");
  const [unitDateTo, setUnitDateTo] = useState("");

  const clearUnitsAndDetails = useCallback(() => {
    latestUnitRequestId.current += 1;
    setUnits([]);
    setIsFetchingUnits(false);
    setValue("details", [], { shouldDirty: true, shouldValidate: true });
  }, [setValue]);

  const fetchAndSetUnits = useCallback(
    async (
      branch: string,
      resetDetails: boolean,
      fromDate?: string,
      toDate?: string,
    ) => {
      const requestId = latestUnitRequestId.current + 1;
      latestUnitRequestId.current = requestId;

      if (!branch) {
        setUnits([]);
        if (resetDetails) {
          setValue("details", [], { shouldDirty: true, shouldValidate: true });
        }
        return;
      }

      setIsFetchingUnits(true);
      try {
        const response = await selectByadUnit(branch, fromDate, toDate);
        if (requestId !== latestUnitRequestId.current) return;
        if (handleExpiredSession(response)) return;

        setUnits(response?.data ?? []);
        if (resetDetails) {
          setValue("details", [], { shouldDirty: true, shouldValidate: true });
        }
      } catch (error) {
        if (requestId !== latestUnitRequestId.current) return;

        console.error("Gagal mengambil data unit:", error);
        setUnits([]);
        toast.error("Gagal mengambil data unit");
      } finally {
        if (requestId === latestUnitRequestId.current) {
          setIsFetchingUnits(false);
        }
      }
    },
    [handleExpiredSession, setValue],
  );

  const handleBranchSelect = useCallback(
    (nextBranch: string, onChange: (value: string) => void) => {
      onChange(nextBranch);
      setUnitDateFrom("");
      setUnitDateTo("");
      clearUnitsAndDetails();
    },
    [clearUnitsAndDetails],
  );

  const handleUnitDateFromChange = useCallback(
    (value: string) => {
      setUnitDateFrom(value);
      clearUnitsAndDetails();
      setUnitDateTo((currentToDate) => {
        if (!value) return "";
        if (!currentToDate || currentToDate >= value) return currentToDate;

        toast.error("Tanggal 'Dari' tidak boleh lebih besar dari Tanggal 'Sampai'.");
        return "";
      });
    },
    [clearUnitsAndDetails],
  );

  const handleUnitDateToChange = useCallback(
    (value: string) => {
      if (unitDateFrom && value && value < unitDateFrom) {
        toast.error("Tanggal 'Sampai' tidak boleh kurang dari Tanggal 'Dari'.");
        setUnitDateTo("");
        clearUnitsAndDetails();
        return;
      }

      setUnitDateTo(value);
      clearUnitsAndDetails();
    },
    [clearUnitsAndDetails, unitDateFrom],
  );

  useEffect(() => {
    if (!initialBranch) return;

    let active = true;
    queueMicrotask(() => {
      if (active) void fetchAndSetUnits(initialBranch, false);
    });
    return () => {
      active = false;
    };
  }, [initialBranch, fetchAndSetUnits]);

  useEffect(() => {
    if (!branch || !unitDateFrom || !unitDateTo) return;

    let active = true;
    queueMicrotask(() => {
      if (active) void fetchAndSetUnits(branch, true, unitDateFrom, unitDateTo);
    });
    return () => {
      active = false;
    };
  }, [branch, fetchAndSetUnits, unitDateFrom, unitDateTo]);

  return {
    units,
    isFetchingUnits,
    unitDateFrom,
    unitDateTo,
    handleBranchSelect,
    handleUnitDateFromChange,
    handleUnitDateToChange,
  };
}

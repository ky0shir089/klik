"use client";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { customerShowType } from "@/data/customer";
import { sppSchema, sppSchemaType } from "@/lib/formSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { sumUnitFields } from "@/lib/helper";
import { sppStore, unitCancel } from "../action";
import { useExpiredSessionRedirect } from "@/hooks/use-expired-session-redirect";
import UnitTable from "./UnitTable";

interface SppFormProps {
  data: customerShowType;
}

const SppForm = ({ data }: SppFormProps) => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const handleExpiredSession = useExpiredSessionRedirect();

  const form = useForm<sppSchemaType>({
    resolver: zodResolver(sppSchema),
    defaultValues: {
      customer_id: data.klik_bidder_id,
      units: [],
    },
  });

  const selectedUnitIds = useWatch({ control: form.control, name: "units" });

  const {
    base: sumBasePrice,
    ticket: sumTicketPrice,
    fee: sumFee,
    final: sumFinalPrice,
    distributed: sumDistributed,
    diff: sumDiff,
  } = useMemo(() => {
    return sumUnitFields(data.units, selectedUnitIds);
  }, [data.units, selectedUnitIds]);

  const allUnitIds = useMemo(
    () => (data.units || []).map((unit: { id: number }) => unit.id),
    [data.units],
  );

  const handleRemoveUnit = useCallback(
    (unit_id: number) => {
      if (!window.confirm("Apakah Anda yakin ingin membatalkan unit ini?"))
        return;

      startTransition(async () => {
        const result = await unitCancel(data.klik_bidder_id, unit_id);
        if (handleExpiredSession(result)) {
          return;
        }

        if (result.success) {
          toast.success(result.message);
          router.refresh();
        } else {
          toast.error(result.message);
        }
      });
    },
    [data.klik_bidder_id, router, handleExpiredSession],
  );

  function onSubmit(values: sppSchemaType) {
    const checkSppStatus = data.units.filter(
      (unit: customerShowType["units"][number]) =>
        values.units.includes(unit.id) && unit.spp_status === null,
    );

    if (checkSppStatus.length > 0) {
      toast.error("Unit belum memiliki no paket dan no kontrak");
      return;
    }

    const selectedUnits = data.units.filter(
      (unit: customerShowType["units"][number]) =>
        values.units.includes(unit.id),
    );
    const branchNames = new Set(
      selectedUnits.map(
        (unit: { auction: { branch_name: string } }) =>
          unit.auction.branch_name,
      ),
    );

    if (branchNames.size > 1) {
      toast.error(
        "Semua unit yang dipilih harus berasal dari balai lelang yang sama.",
      );
      return;
    }

    startTransition(async () => {
      const result = await sppStore(values);
      if (handleExpiredSession(result)) {
        return;
      }

      if (result.success) {
        form.reset();
        toast.success(result.message);
        router.push(`/klik/spp`);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div>
          <h3 className="text-xl">Data Customer</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>KTP Bidder</TableHead>
                <TableHead>Nama Bidder</TableHead>
                <TableHead>VA Bidder</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              <TableRow>
                <TableCell>{new Date().toISOString().split("T")[0]}</TableCell>
                <TableCell>{data.ktp}</TableCell>
                <TableCell>{data.name}</TableCell>
                <TableCell>{data.va_number}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <UnitTable
          control={form.control}
          units={data.units || []}
          allUnitIds={allUnitIds}
          sumBasePrice={sumBasePrice}
          sumTicketPrice={sumTicketPrice}
          sumFee={sumFee}
          sumFinalPrice={sumFinalPrice}
          sumDistributed={sumDistributed}
          sumDiff={sumDiff}
          handleRemoveUnit={handleRemoveUnit}
          isPending={isPending}
        />

        <Button
          type="submit"
          className="w-full cursor-pointer"
          disabled={isPending}
        >
          <LoadingSwap isLoading={isPending}>Submit</LoadingSwap>
        </Button>
      </form>
    </Form>
  );
};

export default SppForm;

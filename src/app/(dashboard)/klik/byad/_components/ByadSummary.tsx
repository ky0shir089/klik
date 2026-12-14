"use client";

import { memo, useId, useMemo } from "react";
import { useWatch, type Control } from "react-hook-form";
import type { byadSchemaType } from "@/lib/formSchema";
import type { ByadUnit } from "./useByadUnitFilters";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumericFormat } from "react-number-format";

const EMPTY_DETAILS: byadSchemaType["details"] = [];

export const ByadSummary = memo(function ByadSummary({
  control,
  units,
}: {
  control: Control<byadSchemaType>;
  units: ByadUnit[];
}) {
  const id = useId();
  const details = useWatch({ control, name: "details" }) ?? EMPTY_DETAILS;
  const unitPrices = useMemo(
    () => new Map(units.map((unit) => [unit.id, unit.price])),
    [units],
  );
  const totals = useMemo(
    () =>
      details.reduce(
        (acc, item) => ({
          amount: acc.amount + (unitPrices.get(item.unit_id) ?? 0),
          byad: acc.byad + (item.byad_amount || 0),
        }),
        { amount: 0, byad: 0 },
      ),
    [details, unitPrices],
  );

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-amount`}>Total Harga Terbentuk</Label>
        <NumericFormat
          id={`${id}-amount`}
          value={totals.amount}
          customInput={Input}
          thousandSeparator="."
          decimalSeparator=","
          readOnly
          className="font-semibold bg-muted"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-byad`}>Total Amount BYAD</Label>
        <NumericFormat
          id={`${id}-byad`}
          value={totals.byad}
          customInput={Input}
          thousandSeparator="."
          decimalSeparator=","
          readOnly
          className="font-semibold bg-muted"
        />
      </div>
    </>
  );
});

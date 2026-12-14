"use client";

import { memo, useCallback, useMemo } from "react";
import {
  type Control,
  type UseFormGetValues,
  type UseFormSetValue,
  useFormState,
  useWatch,
} from "react-hook-form";
import type { byadSchemaType } from "@/lib/formSchema";
import type { ByadUnit } from "./useByadUnitFilters";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ByadDetails = byadSchemaType["details"];
const EMPTY_DETAILS: ByadDetails = [];
const buildByadDetail = (unit: ByadUnit): ByadDetails[number] => ({
  unit_id: unit.id,
  byad_amount: unit.byad_amount,
});

const getSelectAllState = (
  selectedCount: number,
  totalCount: number,
): boolean | "indeterminate" => {
  if (totalCount === 0 || selectedCount === 0) return false;
  return selectedCount === totalCount ? true : "indeterminate";
};

const UnitRow = memo(
  ({
    item,
    index,
    isChecked,
    onCheckedChange,
  }: {
    item: ByadUnit;
    index: number;
    isChecked: boolean;
    onCheckedChange: (unit: ByadUnit, checked: boolean) => void;
  }) => (
    <TableRow>
      <TableCell>
        <Checkbox
          checked={isChecked}
          onCheckedChange={(checked) => onCheckedChange(item, checked === true)}
        />
      </TableCell>
      <TableCell>{index + 1}</TableCell>
      <TableCell>{item.auction.auction_date}</TableCell>
      <TableCell>{item.auction.customer.name}</TableCell>
      <TableCell>{item.police_number}</TableCell>
      <TableCell>{item.chassis_number}</TableCell>
      <TableCell>{item.engine_number}</TableCell>
      <TableCell className="text-right">
        {item.price.toLocaleString("id-ID")}
      </TableCell>
      <TableCell className="text-right">
        {item.byad_amount.toLocaleString("id-ID")}
      </TableCell>
    </TableRow>
  ),
);
UnitRow.displayName = "UnitRow";

export const ByadUnitTable = memo(function ByadUnitTable({
  control,
  getValues,
  setValue,
  units,
  isFetchingUnits,
}: {
  control: Control<byadSchemaType>;
  getValues: UseFormGetValues<byadSchemaType>;
  setValue: UseFormSetValue<byadSchemaType>;
  units: ByadUnit[];
  isFetchingUnits: boolean;
}) {
  const details = useWatch({ control, name: "details" }) ?? EMPTY_DETAILS;
  const { errors } = useFormState({ control, name: "details" });
  const selectedUnitIds = useMemo(
    () => new Set(details.map((detail) => detail.unit_id)),
    [details],
  );
  const selectedVisibleCount = useMemo(
    () => units.filter((unit) => selectedUnitIds.has(unit.id)).length,
    [selectedUnitIds, units],
  );
  const allUnitDetails = useMemo(() => units.map(buildByadDetail), [units]);

  const handleRowCheck = useCallback(
    (unit: ByadUnit, checked: boolean) => {
      const currentDetails = getValues("details") || [];
      const hasDetail = currentDetails.some((detail) => detail.unit_id === unit.id);
      if (checked === hasDetail) return;

      const nextDetails = checked
        ? [...currentDetails, buildByadDetail(unit)]
        : currentDetails.filter((detail) => detail.unit_id !== unit.id);
      setValue("details", nextDetails, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [getValues, setValue],
  );

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      setValue("details", checked ? allUnitDetails : [], {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [allUnitDetails, setValue],
  );

  const selectAllState = getSelectAllState(selectedVisibleCount, units.length);
  const detailError = errors.details?.message?.toString();

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox
                  checked={selectAllState}
                  onCheckedChange={(checked) => handleSelectAll(checked === true)}
                  disabled={isFetchingUnits || units.length === 0}
                />
              </TableHead>
              <TableHead>No</TableHead>
              <TableHead>Tgl Lelang</TableHead>
              <TableHead>Nama Bidder</TableHead>
              <TableHead>Nopol</TableHead>
              <TableHead>Noka</TableHead>
              <TableHead>Nosin</TableHead>
              <TableHead className="text-right">Harga Lelang</TableHead>
              <TableHead className="text-right">Nilai BYAD</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isFetchingUnits ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  <Loader2 className="mx-auto animate-spin" />
                </TableCell>
              </TableRow>
            ) : units.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  Tidak ada data unit
                </TableCell>
              </TableRow>
            ) : (
              units.map((item, index) => (
                <UnitRow
                  key={item.id}
                  item={item}
                  index={index}
                  isChecked={selectedUnitIds.has(item.id)}
                  onCheckedChange={handleRowCheck}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {detailError && (
        <p className="text-[0.8rem] font-medium text-destructive">{detailError}</p>
      )}
    </div>
  );
});

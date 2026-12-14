import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { customerShowType } from "@/data/customer";
import Link from "next/link";

const amountFormatter = new Intl.NumberFormat("id-ID");
const formatAmount = (value?: number) =>
  value == null ? undefined : amountFormatter.format(value);

interface SppUnitTableProps {
  data?: customerShowType;
  selectedUnitIds: Set<number>;
  selectedUnitCount: number;
  areAllUnitsSelected: boolean;
  isSomeUnitSelected: boolean;
  toggleUnit: (id: number, selected: boolean) => void;
  toggleAllUnits: () => void;
}

export default function SppUnitTable({
  data,
  selectedUnitIds,
  selectedUnitCount,
  areAllUnitsSelected,
  isSomeUnitSelected,
  toggleUnit,
  toggleAllUnits,
}: SppUnitTableProps) {
  const units = data?.units ?? [];
  const showDistribution = data?.flag_distribusi;
  const isStatusNew = data?.id_mst_status_spp === 1;

  return (
    <div className="overflow-hidden border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            {isStatusNew ? (
              <TableHead>
                <label
                  htmlFor="select-all-units"
                  className="flex min-h-11 min-w-11 cursor-pointer items-center"
                >
                  <Checkbox
                    id="select-all-units"
                    aria-label="Select all units"
                    checked={
                      isSomeUnitSelected ? "indeterminate" : areAllUnitsSelected
                    }
                    onCheckedChange={toggleAllUnits}
                    disabled={units.length === 0}
                  />
                </label>
              </TableHead>
            ) : null}
            <TableHead>Tgl Lelang</TableHead>
            <TableHead>Nopol</TableHead>
            <TableHead>Noka</TableHead>
            <TableHead>Nosin</TableHead>
            <TableHead className="text-center">Bukti Pelunasan</TableHead>
            <TableHead>No Kontrak</TableHead>
            <TableHead className="text-right">Harga Lelang</TableHead>
            <TableHead className="text-right">Potongan Tiket</TableHead>
            <TableHead className="text-right">Titipan Fee</TableHead>
            <TableHead className="text-right">Total</TableHead>
            {showDistribution ? (
              <>
                <TableHead className="text-right">Harga Distribusi</TableHead>
                <TableHead className="text-right">Selisih</TableHead>
              </>
            ) : null}
            <TableHead>Payment Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {units.map((item: customerShowType["units"][number]) => {
            const isSelected = selectedUnitIds.has(item.id);
            return (
              <TableRow
                key={item.id}
                data-state={isSelected ? "selected" : undefined}
                className={
                  isSelected
                    ? "data-[state=selected]:bg-selection hover:bg-selection/80"
                    : undefined
                }
              >
                {isStatusNew ? (
                  <TableCell>
                    <Checkbox
                      aria-label={`Select unit ${item.police_number}`}
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        toggleUnit(item.id, checked === true)
                      }
                    />
                  </TableCell>
                ) : null}
                <TableCell>{item?.auction.auction_date}</TableCell>
                <TableCell>{item.police_number}</TableCell>
                <TableCell>{item.chassis_number}</TableCell>
                <TableCell>{item.engine_number}</TableCell>
                <TableCell className="text-center">
                  {item.bukti_pembayaran?.foto ? (
                    <Link
                      href={`https://api.kliklelang.co.id/service/image/${item.bukti_pembayaran?.foto}`}
                      target="_blank"
                      className="text-red-500 hover:underline"
                    >
                      LIHAT BUKTI
                    </Link>
                  ) : null}
                </TableCell>
                <TableCell>{item.contract_number}</TableCell>
                <TableCell className="text-right">
                  {formatAmount(item.price)}
                </TableCell>
                <TableCell className="text-right">
                  {formatAmount(item.ticket_price)}
                </TableCell>
                <TableCell className="text-right">
                  {formatAmount(item.admin_fee)}
                </TableCell>
                <TableCell className="text-right">
                  {formatAmount(item.final_price)}
                </TableCell>
                {showDistribution ? (
                  <>
                    <TableCell className="text-right">
                      {formatAmount(item.distributed_price)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatAmount(item.diff_price)}
                    </TableCell>
                  </>
                ) : null}
                <TableCell>{item.payment_status}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={isStatusNew ? 7 : 6}>Total</TableCell>
            <TableCell className="text-right">
              {formatAmount(data?.sum_price)}
            </TableCell>
            <TableCell className="text-right">
              {formatAmount(data?.sum_ticket_price)}
            </TableCell>
            <TableCell className="text-right">
              {formatAmount(data?.sum_admin_fee)}
            </TableCell>
            <TableCell className="text-right">
              {formatAmount(data?.sum_final_price)}
            </TableCell>
            {showDistribution ? (
              <>
                <TableCell className="text-right">
                  {formatAmount(data?.sum_distributed_price)}
                </TableCell>
                <TableCell className="text-right">
                  {formatAmount(data?.sum_diff_price)}
                </TableCell>
              </>
            ) : null}
          </TableRow>
        </TableFooter>
      </Table>
      {isStatusNew ? (
        <div
          className="flex justify-end px-3 py-2 text-sm text-muted-foreground"
          aria-live="polite"
        >
          {selectedUnitCount}/{units.length} units selected
        </div>
      ) : null}
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { customerShowType } from "@/data/customer";
import { sppSchemaType } from "@/lib/formSchema";
import { X } from "lucide-react";
import { memo } from "react";
import { Control } from "react-hook-form";

const updateArray = (arr: number[], id: number, add: boolean) =>
  add ? [...arr, id] : arr.filter((item) => item !== id);

const UnitTable = memo(function UnitTable({
  control,
  units,
  allUnitIds,
  sumBasePrice,
  sumTicketPrice,
  sumFee,
  sumFinalPrice,
  sumDistributed,
  sumDiff,
  handleRemoveUnit,
  isPending,
}: {
  control: Control<sppSchemaType>;
  units: customerShowType["units"];
  allUnitIds: number[];
  sumBasePrice: number;
  sumTicketPrice: number;
  sumFee: number;
  sumFinalPrice: number;
  sumDistributed: number;
  sumDiff: number;
  handleRemoveUnit: (unit_id: number) => void;
  isPending: boolean;
}) {
  return (
    <div>
      <h3 className="text-xl">Data Unit</h3>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <FormField
                  control={control}
                  name="units"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Checkbox
                          checked={
                            allUnitIds.length > 0 &&
                            field.value?.length === allUnitIds.length
                          }
                          onCheckedChange={(checked) =>
                            field.onChange(checked ? allUnitIds : [])
                          }
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </TableHead>
              <TableHead>Tgl Lelang</TableHead>
              <TableHead>Balai Lelang</TableHead>
              <TableHead>Nopol</TableHead>
              <TableHead>Noka</TableHead>
              <TableHead>Nosin</TableHead>
              <TableHead>No Kontrak</TableHead>
              <TableHead>No Paket</TableHead>
              <TableHead className="text-right">Harga Lelang</TableHead>
              <TableHead className="text-right">Potongan Tiket</TableHead>
              <TableHead className="text-right">TitipanFee</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Harga Distribusi</TableHead>
              <TableHead className="text-right">Selisih</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {units.map((item: customerShowType["units"][number]) => (
              <TableRow key={item.id}>
                <TableCell>
                  <FormField
                    control={control}
                    name="units"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(item.id)}
                            onCheckedChange={(checked) =>
                              field.onChange(
                                updateArray(
                                  field.value || [],
                                  item.id,
                                  !!checked,
                                ),
                              )
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TableCell>
                <TableCell>{item?.auction.auction_date}</TableCell>
                <TableCell>{item?.auction.branch_name}</TableCell>
                <TableCell>{item.police_number}</TableCell>
                <TableCell>{item.chassis_number}</TableCell>
                <TableCell>{item.engine_number}</TableCell>
                <TableCell>{item.contract_number}</TableCell>
                <TableCell>{item.package_number}</TableCell>
                <TableCell className="text-right">
                  {item.price.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right">
                  {item.ticket_price.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right">
                  {item.admin_fee.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right">
                  {item.final_price.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right">
                  {item.distributed_price.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right">
                  {item.diff_price.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    size="xs"
                    variant="destructive"
                    className="cursor-pointer disabled:cursor-not-allowed"
                    disabled={isPending}
                    onClick={() => handleRemoveUnit(item.id)}
                  >
                    <X className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={8}>Total</TableCell>
              <TableCell className="text-right">
                {sumBasePrice.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className="text-right">
                {sumTicketPrice.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className="text-right">
                {sumFee.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className="text-right">
                {sumFinalPrice.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className="text-right">
                {sumDistributed.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className="text-right">
                {sumDiff.toLocaleString("id-ID")}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );
});

export default UnitTable;

"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { bankAccountShowType } from "@/data/bank-account";
import { pvShowType } from "@/data/pv";
import { pvSchema, pvSchemaType } from "@/lib/formSchema";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useTransition } from "react";
import { useForm } from "react-hook-form";
import { pvStore } from "../action";
import { toast } from "sonner";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { paymentShowType } from "@/data/repayment";
import { Eye, Loader2 } from "lucide-react";
import InvoiceAction from "../../list-invoice/_components/InvoiceAction";
import { useExpiredSessionRedirect } from "@/hooks/use-expired-session-redirect";

interface iAppProps {
  data: pvShowType;
  bankAccounts: bankAccountShowType;
  payment?: paymentShowType;
}

const PvForm = ({ bankAccounts, data, payment }: iAppProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const handleExpiredSession = useExpiredSessionRedirect();

  const [isPending, startTransition] = useTransition();

  const updateArray = useCallback(
    (arr: number[], id: number, add: boolean) =>
      add ? [...arr, id] : arr.filter((item) => item !== id),
    [],
  );

  const form = useForm<pvSchemaType>({
    resolver: zodResolver(pvSchema),
    defaultValues: {
      paid_date: new Date().toISOString().slice(0, 10),
      description: "",
      payment_method: "BANK",
      bank_account_id: null,
      pvs: [],
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const paymentMethod = form.watch("payment_method");
  const watchedSubtotal = form.watch("pvs");
  const sumTotalAmount = watchedSubtotal
    ? data
        .filter((item: { id: number }) =>
          form.getValues("pvs").includes(item.id),
        )
        .reduce(
          (acc: number, item: { pv_amount: number }) => acc + item.pv_amount,
          0,
        )
    : 0;

  const onSubmit = useCallback(
    (values: pvSchemaType) => {
      const trxDtl = data
        .filter((item: { id: number }) => values.pvs.includes(item.id))
        .map((item: { trx_dtl_id: number }) => item.trx_dtl_id);
      const uniqueTrxDtl = [...new Set(trxDtl)].length;
      if (uniqueTrxDtl > 1) {
        toast.error("Type Trx tidak sama");
        return;
      }

      startTransition(async () => {
        const result = await pvStore(values);
        if (handleExpiredSession(result)) {
          return;
        }

        if (result.success) {
          form.reset();
          toast.success(result.message, { id: "success" });
          if (result.sync) toast.error(result.sync, { id: "sync-error" });
          router.push("/finance/list-pv");
        } else {
          toast.error(result.message);
        }
      });
    },
    [data, router, form, handleExpiredSession],
  );

  function createURL(paymentId: string, typeTrx: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (paymentId) {
      params.set("paymentId", paymentId);
      params.set("typeTrx", typeTrx);
    } else {
      params.delete("paymentId");
      params.delete("typeTrx");
    }
    startTransition(() => {
      router.replace(pathname + "?" + params.toString(), { scroll: false });
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="paid_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal</FormLabel>
              <FormControl>
                <Input type="date" required {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Keterangan</FormLabel>
              <FormControl>
                <Input placeholder="Keterangan" required {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="payment_method"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cara Bayar</FormLabel>
              <Select
                required
                value={field.value}
                onValueChange={(val) => {
                  field.onChange(val);
                  const params = new URLSearchParams(searchParams.toString());
                  params.set("method", val);
                  startTransition(() => {
                    router.replace(pathname + "?" + params.toString(), {
                      scroll: false,
                    });
                  });
                }}
              >
                <FormControl className="w-full">
                  <SelectTrigger>
                    <SelectValue placeholder="Cara Bayar" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="BANK">BANK</SelectItem>
                  <SelectItem value="KAS">KAS</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {paymentMethod === "BANK" ? (
          <FormField
            control={form.control}
            name="bank_account_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bank</FormLabel>
                <Select
                  required
                  value={field.value ? String(field.value) : ""}
                  onValueChange={(val) => field.onChange(Number(val))}
                >
                  <FormControl className="w-full">
                    <SelectTrigger>
                      <SelectValue placeholder="Select Bank" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {bankAccounts.map((item: bankAccountShowType) => (
                      <SelectItem key={item.id} value={String(item.id)}>
                        {item.bank.name} - {item.account_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}

        <Table className={cn("border-2")}>
          <TableHeader>
            <TableRow>
              <TableHead></TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Bank</TableHead>
              <TableHead>Nomor Rekening</TableHead>
              <TableHead className="text-right">Total Amount</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item: pvShowType) => (
              <TableRow key={item.id}>
                <TableCell>
                  <FormField
                    control={form.control}
                    name="pvs"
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
                <TableCell>{item.created_at.split("T")[0]}</TableCell>
                <TableCell>{item.supplier.name}</TableCell>
                <TableCell>
                  {item.supplier_account?.bank.name ?? "KAS"}
                </TableCell>
                <TableCell>{item.supplier_account?.account_number}</TableCell>
                <TableCell className="text-right">
                  {item.pv_amount.toLocaleString("id-ID")}
                </TableCell>
                <TableCell>
                  <Dialog
                    open={
                      searchParams.get("paymentId") ===
                      String(item.processable_id)
                    }
                    onOpenChange={(open) => {
                      if (open) {
                        createURL(
                          String(item.processable_id),
                          String(item.trx_dtl_id),
                        );
                      } else {
                        createURL("", "");
                      }
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="View Detail"
                        className="rounded-full cursor-pointer size-4"
                      >
                        <Eye className="size-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="min-w-fit">
                      <DialogHeader>
                        <DialogTitle>Detail Transaksi</DialogTitle>
                        <DialogDescription />
                      </DialogHeader>
                      {payment &&
                      searchParams.get("paymentId") ===
                        String(item.processable_id) ? (
                        <div className="no-scrollbar -mx-4 w-screen max-h-[50vh] overflow-y-auto px-4">
                          <InvoiceAction data={payment} />
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-40">
                          <Loader2 className="animate-spin size-8 text-muted-foreground" />
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={5}>Total</TableCell>
              <TableCell className="text-right">
                {sumTotalAmount.toLocaleString("id-ID")}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>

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

export default PvForm;

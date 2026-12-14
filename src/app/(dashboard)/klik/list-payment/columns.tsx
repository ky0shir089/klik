"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { paymentShowType } from "@/data/repayment";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";
import { Loader2, RotateCw } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { sppSync } from "./action";
import { useExpiredSessionRedirect } from "@/hooks/use-expired-session-redirect";

const SyncButton = ({ paymentId }: { paymentId: number }) => {
  const [isPending, startTransition] = useTransition();
  const handleExpiredSession = useExpiredSessionRedirect();

  function onSync() {
    startTransition(async () => {
      const result = await sppSync(paymentId);

      if (handleExpiredSession(result)) {
        return;
      }

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Retry sync"
      disabled={isPending}
      onClick={() => onSync()}
    >
      {isPending ? <Loader2 className="animate-spin" /> : <RotateCw />}
    </Button>
  );
};

export const columns: ColumnDef<paymentShowType>[] = [
  {
    header: "Payment Date",
    accessorKey: "payment_date",
    cell: ({ row }) => row.original.payment_date,
  },
  {
    header: () => <div className="text-center">Total SPP</div>,
    accessorKey: "total_spp",
    cell: ({ row }) => (
      <div className="text-center">{row.original.total_spp}</div>
    ),
  },
  {
    header: () => <div className="text-center">Total Unit</div>,
    accessorKey: "total_unit",
    cell: ({ row }) => (
      <div className="text-center">{row.original.total_unit}</div>
    ),
  },
  {
    header: () => <div className="text-right">Total Amount</div>,
    accessorKey: "total_amount",
    cell: ({ row }) => (
      <div className="text-right">
        {row.original.total_amount.toLocaleString("id-ID")}
      </div>
    ),
  },
  {
    header: "Status",
    accessorKey: "status",
  },
  {
    header: "Action",
    cell: ({ row }) => (
      <Link
        className={buttonVariants({ variant: "link", size: "sm" })}
        href={`/klik/list-payment/${row.original.id}`}
      >
        <Eye />
        View
      </Link>
    ),
  },
  {
    header: "Sync",
    cell: ({ row }) =>
      row.original.is_sync === false ? (
        <SyncButton paymentId={row.original.id} />
      ) : null,
  },
];

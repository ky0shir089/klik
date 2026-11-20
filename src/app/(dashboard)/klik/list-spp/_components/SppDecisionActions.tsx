import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface SppDecisionActionsProps {
  id_mst_status_spp?: number;
  isPaymentComplete: boolean;
  isPending: boolean;
  areAllUnitsSelected: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: string;
  onReasonChange: (reason: string) => void;
  onSubmit: (status: "approved" | "rejected") => void;
}

export default function SppDecisionActions({
  id_mst_status_spp,
  isPaymentComplete,
  isPending,
  areAllUnitsSelected,
  open,
  onOpenChange,
  reason,
  onReasonChange,
  onSubmit,
}: SppDecisionActionsProps) {
  if (id_mst_status_spp !== 1 || !isPaymentComplete) return null;

  return (
    <div className="grid grid-cols-2 gap-2">
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <Button
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending || !areAllUnitsSelected}
          >
            Reject
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Reject SPP</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this SPP.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid items-center grid-cols-4 gap-4">
              <Label htmlFor="reason" className="text-right">
                Reason
              </Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(event) => onReasonChange(event.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              variant="destructive"
              onClick={() => onSubmit("rejected")}
              disabled={isPending || !areAllUnitsSelected}
              className="cursor-pointer"
            >
              <LoadingSwap isLoading={isPending}>Confirm Reject</LoadingSwap>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Button
        type="submit"
        className="bg-green-400 cursor-pointer"
        onClick={() => onSubmit("approved")}
        disabled={isPending || !areAllUnitsSelected}
      >
        <LoadingSwap isLoading={isPending}>Approve</LoadingSwap>
      </Button>
    </div>
  );
}

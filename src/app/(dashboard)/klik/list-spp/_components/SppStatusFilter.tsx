"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { SppStatus } from "@/data/spp-v2";

const statusLabels: Record<SppStatus, string> = {
  "1": "NEW",
  "2": "APPROVED",
  "3": "REJECTED",
};

const SppStatusFilter = ({ statuses }: { statuses: readonly SppStatus[] }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const status =
    statuses.find(
      (item) => item === searchParams.get("id_mst_spp_status")
    ) ?? "1";

  return (
    <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:min-w-48">
      <label htmlFor="spp-status-filter" className="text-sm font-medium">
        Status SPP
      </label>
      <Select
        value={status}
        onValueChange={(value) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("page", "1");
          if (value === "ALL") {
            params.delete("id_mst_spp_status");
          } else {
            params.set("id_mst_spp_status", value);
          }
          router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        }}
      >
        <SelectTrigger id="spp-status-filter" className="min-h-11 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {statuses.map((item) => (
            <SelectItem key={item} value={item}>
              {statusLabels[item]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default SppStatusFilter;

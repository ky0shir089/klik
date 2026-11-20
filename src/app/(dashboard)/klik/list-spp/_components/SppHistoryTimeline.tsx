import { CheckCircle2, Clock, XCircle } from "lucide-react";

type SppHistoryEntry = {
  id: number;
  id_mst_status_spp: number;
  status_spp: string;
  created_at: string;
  created_by: string;
  keterangan: string;
};

export default function SppHistoryTimeline({
  items,
}: {
  items?: SppHistoryEntry[];
}) {
  if (!items?.length) return null;

  return (
    <section
      aria-labelledby="spp-history-title"
      className="rounded-lg border bg-muted/20 p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2
          id="spp-history-title"
          className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
        >
          SPP History
        </h2>
        <span className="text-xs text-muted-foreground">
          {items.length} {items.length === 1 ? "event" : "events"}
        </span>
      </div>

      <ol className="space-y-4">
        {items.map((item, index) => {
          const approved = item.id_mst_status_spp === 2;
          const rejected = item.id_mst_status_spp === 3;
          const Icon = approved ? CheckCircle2 : rejected ? XCircle : Clock;

          return (
            <li key={item.id} className="relative flex gap-3">
              {index < items.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute left-[9px] top-6 h-[calc(100%+1rem)] w-px bg-border"
                />
              ) : null}
              <span
                className={`relative z-10 flex size-5 shrink-0 items-center justify-center rounded-full bg-background ${
                  approved
                    ? "text-green-600 dark:text-green-400"
                    : rejected
                      ? "text-destructive"
                      : "text-amber-600 dark:text-amber-400"
                }`}
              >
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="text-sm font-medium text-foreground">
                    {item.status_spp}{" "}
                    <span className="font-normal text-muted-foreground">
                      by
                    </span>{" "}
                    {item.created_by ?? "Unknown user"}
                  </p>
                  {item.created_at ? (
                    <time
                      className="text-xs tabular-nums text-muted-foreground"
                      dateTime={item.created_at}
                    >
                      {`${item.created_at.split("T")[0]}` +
                        " " +
                        item.created_at.split("T")[1].split(".")[0]}
                    </time>
                  ) : null}
                </div>
                {rejected && item.keterangan ? (
                  <p className="mt-1 wrap-break-words text-sm text-destructive">
                    {item.keterangan}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

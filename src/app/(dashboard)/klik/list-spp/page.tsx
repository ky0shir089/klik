import { Suspense } from "react";
import { DataTableSkeleton } from "@/components/data-table-skeleton";
import Unauthorized from "@/components/unauthorized";
import SearchBox from "@/components/SearchBox";
import { redirectIfUnauthorized } from "@/lib/server-auth";
import { listSpp, type SppStatus } from "@/data/spp-v2";
import Columns from "./columns";
import SppStatusFilter from "./_components/SppStatusFilter";

const sppStatuses = ["1", "2", "3"] satisfies readonly SppStatus[];
const defaultStatus: SppStatus = "1";

const RenderTable = async ({
  page,
  rows,
  query,
  status,
}: {
  page: number;
  rows: number;
  query: string;
  status: SppStatus;
}) => {
  const result = await listSpp(page, rows, query, status);
  await redirectIfUnauthorized(result);
  if (result.isForbidden) {
    return <Unauthorized />;
  }
  const { data } = result;
  const { data: spps, meta } = data;

  return <Columns data={spps} meta={meta} />;
};

const listSppPage = async (props: {
  searchParams?: Promise<{
    q?: string;
    page?: number;
    rows?: number;
    id_mst_spp_status?: string;
  }>;
}) => {
  const searchParams = await props.searchParams;
  const query = searchParams?.q || "";
  const page = searchParams?.page || 1;
  const rows = searchParams?.rows || 10;
  const status = sppStatuses.includes(
    searchParams?.id_mst_spp_status as SppStatus
  )
    ? (searchParams?.id_mst_spp_status as SppStatus)
    : defaultStatus;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="mb-4 text-3xl font-bold">List SPP</h2>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1 [&_input]:h-11">
          <SearchBox />
        </div>
        <SppStatusFilter statuses={sppStatuses} />
      </div>

      <Suspense
        key={`${query}-${page}-${rows}-${status ?? "all"}`}
        fallback={<DataTableSkeleton />}
      >
        <RenderTable query={query} page={page} rows={rows} status={status} />
      </Suspense>
    </div>
  );
};

export default listSppPage;

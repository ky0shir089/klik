"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { customerShowType } from "@/data/customer";
import { invoiceShowType } from "@/data/invoice";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Paperclip } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { memo } from "../action";
import { useAuthenticatedFileDownload } from "@/hooks/use-authenticated-file-download";

const InvoiceExternalData = ({ data }: invoiceShowType) => {
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const downloadFile = useAuthenticatedFileDownload();
  const filteredUnits = data.units.filter((item: customerShowType["units"][0]) =>
    [
      item.unit.police_number,
      item.unit.engine_number,
      item.unit.auction.customer.name,
      item.unit.auction.branch_name,
      item.unit.contract_number,
    ].some((value) => String(value ?? "").toLowerCase().includes(search.trim().toLowerCase())),
  );
  const pageCount = showAll ? 1 : Math.ceil(filteredUnits.length / 10);
  const pageUnits = showAll
    ? filteredUnits
    : filteredUnits.slice((page - 1) * 10, page * 10);

  async function downloadMemo() {
    startTransition(async () => {
      const file = await memo(data.id);
      downloadFile(
        file,
        `Invoice_External_${data.invoice_external_no.replaceAll("/", "_")}.pdf`,
      );
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className={cn("text-2xl")}>
          Invoice External Detail
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Table>
              <TableBody>
                <TableRow>
                  <TableHead>Tanggal Pengajuan</TableHead>
                  <TableCell>{data.date}</TableCell>
                </TableRow>

                <TableRow>
                  <TableHead>Tanggal Jatuh Tempo</TableHead>
                  <TableCell>{data.due_date}</TableCell>
                </TableRow>

                <TableRow>
                  <TableHead>Invoice No</TableHead>
                  <TableCell>{data.invoice_external_no}</TableCell>
                </TableRow>

                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableCell>{data.supplier.name}</TableCell>
                </TableRow>

                <TableRow>
                  <TableHead>Keterangan</TableHead>
                  <TableCell>{data.description}</TableCell>
                </TableRow>

                <TableRow>
                  <TableHead>Total Unit</TableHead>
                  <TableCell>{data.total_unit}</TableCell>
                </TableRow>

                <TableRow>
                  <TableHead>Amount Real</TableHead>
                  <TableCell>
                    {Number(data.total_amount_real).toLocaleString("id-ID")}
                  </TableCell>
                </TableRow>

                {data.total_amount_manual > 0 ? (
                  <TableRow>
                    <TableHead>Amount Tagihan</TableHead>
                    <TableCell>
                      {Number(data.total_amount_manual).toLocaleString("id-ID")}
                    </TableCell>
                  </TableRow>
                ) : null}

                <TableRow>
                  <TableHead>Penandatangan</TableHead>
                  <TableCell>{data.signatory}</TableCell>
                </TableRow>

                {data.attachment ? (
                  <TableRow>
                    <TableHead>Attachment</TableHead>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Paperclip className="size-4" />
                        <Link
                          href={`${env.NEXT_PUBLIC_BASE_URL}/storage/${data.attachment.path}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600"
                        >
                          {data.attachment.filename}
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : null}

                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableCell>{data.status}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              aria-label="Cari unit berdasarkan nopol, nosin, bidder, cabang, atau kontrak"
              className="sm:max-w-sm"
              placeholder="Cari nopol, nosin, bidder, cabang, kontrak..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
            <div className="flex items-center gap-3">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {filteredUnits.length} unit ditemukan
              </p>
              <Select
                value={showAll ? "all" : "10"}
                onValueChange={(value) => {
                  setShowAll(value === "all");
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Jumlah unit per halaman" className="w-fit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 per halaman</SelectItem>
                  <SelectItem value="all">Semua unit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="w-full overflow-x-auto border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Nopol</TableHead>
                  <TableHead>Nosin</TableHead>
                  <TableHead>Nama Bidder</TableHead>
                  <TableHead>Cabang</TableHead>
                  <TableHead>No Kontrak</TableHead>
                  <TableHead className="text-right">Harga Terbentuk</TableHead>
                  <TableHead className="text-right">Fee Lelang</TableHead>
                  <TableHead className="text-right">PPn</TableHead>
                  <TableHead className="text-right">PPh</TableHead>
                  <TableHead className="text-right">Netto</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {pageUnits.length ? pageUnits.map((item: customerShowType["units"][0], index: number) => (
                    <TableRow key={item.id}>
                      <TableCell>{(page - 1) * 10 + index + 1}</TableCell>
                      <TableCell>{item.unit.auction.auction_date}</TableCell>
                      <TableCell className="font-medium">
                        {item.unit.police_number}
                      </TableCell>
                      <TableCell>{item.unit.engine_number}</TableCell>
                      <TableCell>{item.unit.auction.customer.name}</TableCell>
                      <TableCell>{item.unit.auction.branch_name}</TableCell>
                      <TableCell>{item.unit.contract_number}</TableCell>
                      <TableCell className="text-right">
                        {Number(item.unit.price).toLocaleString("id-ID")}
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(item.unit.fee_amount).toLocaleString("id-ID")}
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(item.unit.ppn_amount).toLocaleString("id-ID")}
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(item.unit.pph_amount).toLocaleString("id-ID")}
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(item.unit.net_amount).toLocaleString("id-ID")}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={12} className="h-24 text-center text-muted-foreground">
                        Tidak ada unit yang cocok dengan pencarian.
                      </TableCell>
                    </TableRow>
                  )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Menampilkan {filteredUnits.length ? (page - 1) * 10 + 1 : 0}–
              {showAll ? filteredUnits.length : Math.min(page * 10, filteredUnits.length)} dari {filteredUnits.length} unit
            </p>
            {!showAll && <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft aria-hidden="true" />
                Sebelumnya
              </Button>
              <span className="min-w-20 text-center text-sm" aria-live="polite">
                Halaman {page} dari {pageCount || 1}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= pageCount}
                onClick={() => setPage((current) => current + 1)}
              >
                Berikutnya
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>}
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full mt-6 bg-teal-500 cursor-pointer hover:bg-teal-600"
          disabled={isPending}
          onClick={downloadMemo}
        >
          <LoadingSwap isLoading={isPending}>Cetak Memo</LoadingSwap>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default InvoiceExternalData;

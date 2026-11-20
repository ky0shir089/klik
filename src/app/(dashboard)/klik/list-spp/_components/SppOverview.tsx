import { Table, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { customerShowType } from "@/data/customer";
import { File } from "lucide-react";
import Link from "next/link";

interface SppOverviewProps {
  data?: customerShowType;
}

interface FileProps {
  id: number;
  file_path: string;
  keterangan: string;
}

export default function SppOverview({ data }: SppOverviewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
      <Table>
        <TableBody>
          <TableRow>
            <TableHead>Bidder</TableHead>
            <TableCell>{data?.bidder_name}</TableCell>
          </TableRow>
          <TableRow>
            <TableHead>Balai Lelang</TableHead>
            <TableCell>{data?.branch_name}</TableCell>
          </TableRow>
          <TableRow>
            <TableHead>Nomor Paket</TableHead>
            <TableCell>{data?.package_number}</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <div className="space-y-4">
        <p className="text-muted-foreground">File Pendukung</p>
        <div className="flex justify-start gap-4 flex-wrap">
          {data?.files.map((file: FileProps) => (
            <div
              key={file.id}
              className="flex flex-col items-center justify-center gap-2"
            >
              <Link
                href={`https://api.kliklelang.co.id/service/image/${file.file_path}`}
                target="_blank"
              >
                <File className="size-12" />
              </Link>
              <span className="text-sm">{file.keterangan}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronsUpDown, Paperclip } from "lucide-react";
import type { Control } from "react-hook-form";
import type { byadSchemaType } from "@/lib/formSchema";
import type { byadShowType } from "@/data/byad";
import type { branchShowType } from "@/data/select";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function ByadFields({
  control,
  branches,
  data,
  isEdit,
  isFetchingUnits,
  selectedBranch,
  unitDateFrom,
  unitDateTo,
  onBranchSelect,
  onUnitDateFromChange,
  onUnitDateToChange,
}: {
  control: Control<byadSchemaType>;
  branches: branchShowType[];
  data?: byadShowType;
  isEdit: boolean;
  isFetchingUnits: boolean;
  selectedBranch: string;
  unitDateFrom: string;
  unitDateTo: string;
  onBranchSelect: (branch: string, onChange: (value: string) => void) => void;
  onUnitDateFromChange: (value: string) => void;
  onUnitDateToChange: (value: string) => void;
}) {
  const [openBranch, setOpenBranch] = useState(false);

  return (
    <>
      <FormField
        control={control}
        name="date"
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
        control={control}
        name="branch"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Cabang</FormLabel>
            <Popover open={openBranch} onOpenChange={setOpenBranch}>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between",
                      !field.value && "text-muted-foreground",
                    )}
                    disabled={isFetchingUnits || isEdit}
                  >
                    {field.value || "Select Cabang"}
                    <ChevronsUpDown className="w-4 h-4 ml-2 opacity-50 shrink-0" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
                <Command>
                  <CommandInput placeholder="Cari cabang..." />
                  <CommandList>
                    <CommandEmpty>Cabang tidak ditemukan.</CommandEmpty>
                    <CommandGroup>
                      {branches.map((item) => (
                        <CommandItem
                          key={item.pejabat_lelang}
                          value={item.pejabat_lelang}
                          onSelect={() => {
                            onBranchSelect(item.pejabat_lelang, field.onChange);
                            setOpenBranch(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              item.pejabat_lelang === field.value
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                          {item.pejabat_lelang}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="flex flex-col gap-2">
        <Label htmlFor="byad-unit-date-from">Dari Tanggal Lelang</Label>
        <Input
          id="byad-unit-date-from"
          type="date"
          value={unitDateFrom}
          disabled={!selectedBranch}
          onChange={(event) => onUnitDateFromChange(event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="byad-unit-date-to">Sampai Tanggal Lelang</Label>
        <Input
          id="byad-unit-date-to"
          type="date"
          value={unitDateTo}
          min={unitDateFrom}
          disabled={!selectedBranch || !unitDateFrom}
          onChange={(event) => onUnitDateToChange(event.target.value)}
        />
      </div>

      <FormField
        control={control}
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
        control={control}
        name="attachment"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Attachment</FormLabel>
            <FormControl>
              <Input
                type="file"
                placeholder="Browse File"
                accept=".pdf"
                onChange={(event) => field.onChange(event.target.files?.[0])}
              />
            </FormControl>
            <FormDescription>Max file size 1MB. PDF format only.</FormDescription>
            {data?.attachment ? (
              <div className="flex items-center gap-1 mt-2 text-sm">
                <Paperclip className="size-4" />
                <Link
                  href={`${env.NEXT_PUBLIC_BASE_URL}/storage/${data.attachment.path || ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600"
                >
                  {data.attachment.filename}
                </Link>
              </div>
            ) : null}
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

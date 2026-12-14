"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { byadSchema, type byadSchemaType } from "@/lib/formSchema";
import type { byadShowType } from "@/data/byad";
import type { branchShowType } from "@/data/select";
import { useExpiredSessionRedirect } from "@/hooks/use-expired-session-redirect";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { byadStore, byadUpdate } from "../action";
import { ByadFields } from "./ByadFields";
import { ByadSummary } from "./ByadSummary";
import { ByadUnitTable } from "./ByadUnitTable";
import { useByadUnitFilters } from "./useByadUnitFilters";

interface ByadFormProps {
  data?: byadShowType;
  branches: branchShowType[];
}

const ByadForm = ({ data, branches }: ByadFormProps) => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const handleExpiredSession = useExpiredSessionRedirect();
  const isEdit = Boolean(data?.id);
  const form = useForm<byadSchemaType>({
    resolver: zodResolver(byadSchema),
    defaultValues: {
      date: data?.date || new Date().toISOString().slice(0, 10),
      branch: data?.branch || "",
      description: data?.description || "",
      attachment: data?.attachment || null,
      status: data?.status || "NEW",
      details: data?.details ?? [],
    },
  });
  const { control, getValues, handleSubmit, reset, setValue } = form;
  const selectedBranch = useWatch({ control, name: "branch" }) ?? "";
  const unitFilters = useByadUnitFilters(selectedBranch, data?.branch, setValue);

  function onSubmit(values: byadSchemaType) {
    startTransition(async () => {
      const result = data?.id
        ? await byadUpdate(data.id, values)
        : await byadStore(values);
      if (handleExpiredSession(result)) return;

      if (result.success) {
        reset();
        toast.success(result.message);
        router.push("/klik/byad");
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">
          {isEdit ? "Edit BYAD" : "Pembuatan BYAD"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid items-start grid-cols-1 gap-4 space-y-2 sm:grid-cols-2">
              <ByadFields
                control={control}
                branches={branches}
                data={data}
                isEdit={isEdit}
                isFetchingUnits={unitFilters.isFetchingUnits}
                selectedBranch={selectedBranch}
                unitDateFrom={unitFilters.unitDateFrom}
                unitDateTo={unitFilters.unitDateTo}
                onBranchSelect={unitFilters.handleBranchSelect}
                onUnitDateFromChange={unitFilters.handleUnitDateFromChange}
                onUnitDateToChange={unitFilters.handleUnitDateToChange}
              />
              <ByadSummary control={control} units={unitFilters.units} />
            </div>
            <ByadUnitTable
              control={control}
              getValues={getValues}
              setValue={setValue}
              units={unitFilters.units}
              isFetchingUnits={unitFilters.isFetchingUnits}
            />
            <Button
              type="submit"
              className="w-full cursor-pointer"
              disabled={isPending}
            >
              <LoadingSwap isLoading={isPending}>
                {isEdit ? "Update" : "Create"}
              </LoadingSwap>
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default ByadForm;

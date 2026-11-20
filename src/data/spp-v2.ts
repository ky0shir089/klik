"use server";

import axiosInstance from "@/lib/axios";
import { parseAxiosError } from "@/lib/parseAxiosError";

export type SppStatus = "1" | "2" | "3";

export async function listSpp(
  page: number,
  rows: number,
  search?: string,
  status?: SppStatus
) {
  try {
    const { data } = await axiosInstance.get(`/klik/v2/spp-v2`, {
      params: {
        page,
        rows,
        search,
        ...(status && { id_mst_spp_status: status }),
      },
    });
    return data;
  } catch (error) {
    return parseAxiosError(error);
  }
}
export type listSppType = Awaited<ReturnType<typeof listSpp>>[0];

export async function sppDetail(id: number) {
  try {
    const { data } = await axiosInstance.get(`/klik/v2/spp-v2/${id}`);
    return data;
  } catch (error) {
    return parseAxiosError(error);
  }
}
export type SppDetailType = Awaited<ReturnType<typeof sppDetail>>[0];

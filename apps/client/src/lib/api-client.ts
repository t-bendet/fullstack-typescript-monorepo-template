import { API_PREFIX, AppError, ErrorCode } from "@repo/domain";
import axios, { type AxiosRequestConfig } from "axios";
import type { z } from "zod";

const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL ?? API_PREFIX,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

export async function request<T>(
  schema: z.ZodType<{ data: T }>,
  config: AxiosRequestConfig,
): Promise<T> {
  if (!api.defaults.baseURL?.trim()) {
    throw new AppError(
      "VITE_APP_API_URL cannot be empty.",
      ErrorCode.INTERNAL_ERROR,
    );
  }
  const { data } = await api.request<unknown>(config);
  return schema.parse(data).data;
}

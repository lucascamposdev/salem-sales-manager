import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const filterSettingSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  color: z.string(),
  active: z.boolean(),
});

export const filtersListRequestSchema = z.undefined();
export const filtersListResponseSchema = z.array(filterSettingSchema);
export const filtersListResultSchema = createIpcResultSchema(filtersListResponseSchema);

export const filtersUpdateRequestSchema = z.object({
  id: z.number().int(),
  color: z.string().min(1),
  active: z.boolean(),
});
export const filtersUpdateResponseSchema = z.undefined();
export const filtersUpdateResultSchema = createIpcResultSchema(filtersUpdateResponseSchema);

export type FilterSetting = z.infer<typeof filterSettingSchema>;
export type FiltersListResponse = z.infer<typeof filtersListResponseSchema>;
export type FiltersUpdateRequest = z.infer<typeof filtersUpdateRequestSchema>;

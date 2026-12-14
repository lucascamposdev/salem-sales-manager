import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const homeGetDataRequestSchema = z.undefined();

const homeStageSummarySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  leadCount: z.number().int().nonnegative(),
});

const homeFilterSummarySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  pipelineTitle: z.string().nullable(),
  color: z.string(),
  stages: z.array(homeStageSummarySchema),
});

export const homeGetDataResponseSchema = z.object({
  userName: z.string().nullable(),
  filters: z.array(homeFilterSummarySchema),
});
export const homeGetDataResultSchema = createIpcResultSchema(homeGetDataResponseSchema);

export type HomeGetDataResponse = z.infer<typeof homeGetDataResponseSchema>;
export type HomeFilterSummary = z.infer<typeof homeFilterSummarySchema>;
export type HomeStageSummary = z.infer<typeof homeStageSummarySchema>;

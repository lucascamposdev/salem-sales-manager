import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

const entitySyncCountsSchema = z.object({
  created: z.number().int().nonnegative(),
  updated: z.number().int().nonnegative(),
  removed: z.number().int().nonnegative(),
});

export const crmSyncRequestSchema = z.undefined();
export const crmSyncResponseSchema = z.object({
  pipelines: entitySyncCountsSchema,
  stages: entitySyncCountsSchema,
  leads: entitySyncCountsSchema,
  filters: entitySyncCountsSchema,
});
export const crmSyncResultSchema = createIpcResultSchema(crmSyncResponseSchema);

export const crmAutoSyncRequestSchema = z.undefined();
export const crmAutoSyncResponseSchema = crmSyncResponseSchema.nullable();
export const crmAutoSyncResultSchema = createIpcResultSchema(crmAutoSyncResponseSchema);

export const crmSyncPhaseSchema = z.enum(["pipelines", "filters", "stages", "leads", "error"]);
export const crmSyncProgressEventSchema = z.object({
  phase: crmSyncPhaseSchema,
  message: z.string(),
});

export type CrmSyncResponse = z.infer<typeof crmSyncResponseSchema>;
export type CrmAutoSyncResponse = z.infer<typeof crmAutoSyncResponseSchema>;
export type EntitySyncCounts = z.infer<typeof entitySyncCountsSchema>;
export type CrmSyncPhase = z.infer<typeof crmSyncPhaseSchema>;
export type CrmSyncProgressEvent = z.infer<typeof crmSyncProgressEventSchema>;

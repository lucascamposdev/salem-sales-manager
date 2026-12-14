import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const stageLeadTagSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  color: z.string().nullable(),
});

export const stageLeadFilterSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  color: z.string(),
});

export const leadExecutionsByPeriodSchema = z.object({
  MORNING: z.number().int().min(0).max(1),
  AFTERNOON: z.number().int().min(0).max(1),
  EVENING: z.number().int().min(0).max(1),
});

export const stageLeadSchema = z.object({
  id: z.number().int(),
  externalId: z.string(),
  company: z.string(),
  country: z.string().nullable(),
  name: z.string(),
  number: z.string().nullable(),
  createdAt: z.string().nullable(),
  updatedAt: z.string().nullable(),
  temperatureTitle: z.string().nullable(),
  stageTitle: z.string(),
  executions: leadExecutionsByPeriodSchema,
  inExecutionQueue: z.boolean(),
  tags: z.array(stageLeadTagSchema),
  filters: z.array(stageLeadFilterSchema),
});

export const stageGetLeadsRequestSchema = z.object({
  stageId: z.number().int(),
  filterId: z.number().int(),
});
export const stageGetLeadsResponseSchema = z.array(stageLeadSchema);
export const stageGetLeadsResultSchema = createIpcResultSchema(stageGetLeadsResponseSchema);

export const stageGetLeadRequestSchema = z.object({
  leadId: z.number().int(),
});
export const stageGetLeadResponseSchema = stageLeadSchema.nullable();
export const stageGetLeadResultSchema = createIpcResultSchema(stageGetLeadResponseSchema);

export const leadSearchResultSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  company: z.string(),
});

export const stageSearchLeadsRequestSchema = z.object({
  query: z.string(),
});
export const stageSearchLeadsResponseSchema = z.array(leadSearchResultSchema);
export const stageSearchLeadsResultSchema = createIpcResultSchema(stageSearchLeadsResponseSchema);

export type StageLeadTag = z.infer<typeof stageLeadTagSchema>;
export type StageLeadFilter = z.infer<typeof stageLeadFilterSchema>;
export type LeadExecutionsByPeriod = z.infer<typeof leadExecutionsByPeriodSchema>;
export type StageLead = z.infer<typeof stageLeadSchema>;
export type StageGetLeadsRequest = z.infer<typeof stageGetLeadsRequestSchema>;
export type StageGetLeadsResponse = z.infer<typeof stageGetLeadsResponseSchema>;
export type StageGetLeadRequest = z.infer<typeof stageGetLeadRequestSchema>;
export type StageGetLeadResponse = z.infer<typeof stageGetLeadResponseSchema>;
export type LeadSearchResult = z.infer<typeof leadSearchResultSchema>;
export type StageSearchLeadsRequest = z.infer<typeof stageSearchLeadsRequestSchema>;
export type StageSearchLeadsResponse = z.infer<typeof stageSearchLeadsResponseSchema>;

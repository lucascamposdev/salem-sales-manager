import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const executionPeriodSchema = z.enum(["MORNING", "AFTERNOON", "EVENING"]);

export const executionQueueLeadSchema = z.object({
  id: z.number().int(),
  company: z.string(),
  name: z.string(),
  executions: z.number().int().min(0).max(1),
});

export const executionsListRequestSchema = z.object({
  period: executionPeriodSchema,
});
export const executionsListResponseSchema = z.array(executionQueueLeadSchema);
export const executionsListResultSchema = createIpcResultSchema(executionsListResponseSchema);

export const executionsAddRequestSchema = z.object({
  leadIds: z.array(z.number().int()),
});
export const executionsAddResponseSchema = z.undefined();
export const executionsAddResultSchema = createIpcResultSchema(executionsAddResponseSchema);

export const executionsRemoveRequestSchema = z.object({
  period: executionPeriodSchema,
  leadId: z.number().int(),
});
export const executionsRemoveResponseSchema = z.undefined();
export const executionsRemoveResultSchema = createIpcResultSchema(executionsRemoveResponseSchema);

export const executionsRemoveAllRequestSchema = z.object({
  leadId: z.number().int(),
});
export const executionsRemoveAllResponseSchema = z.undefined();
export const executionsRemoveAllResultSchema = createIpcResultSchema(executionsRemoveAllResponseSchema);

export const executionsSetExecutionsRequestSchema = z.object({
  period: executionPeriodSchema,
  leadId: z.number().int(),
  executions: z.number().int().min(0).max(1),
});
export const executionsSetExecutionsResponseSchema = z.undefined();
export const executionsSetExecutionsResultSchema = createIpcResultSchema(executionsSetExecutionsResponseSchema);

export type ExecutionPeriod = z.infer<typeof executionPeriodSchema>;
export type ExecutionQueueLead = z.infer<typeof executionQueueLeadSchema>;
export type ExecutionsListRequest = z.infer<typeof executionsListRequestSchema>;
export type ExecutionsAddRequest = z.infer<typeof executionsAddRequestSchema>;
export type ExecutionsRemoveRequest = z.infer<typeof executionsRemoveRequestSchema>;
export type ExecutionsRemoveAllRequest = z.infer<typeof executionsRemoveAllRequestSchema>;
export type ExecutionsSetExecutionsRequest = z.infer<typeof executionsSetExecutionsRequestSchema>;

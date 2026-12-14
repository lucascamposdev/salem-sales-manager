import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const integrationJobTypeSchema = z.enum(["FETCH_NOTES", "SYNC_TAGS", "UPDATE_LEAD_EXECUTION"]);

export const integrationQueueJobSchema = z.object({
  id: z.number().int(),
  leadId: z.number().int().nullable(),
  company: z.string(),
  name: z.string().nullable(),
  jobType: integrationJobTypeSchema,
  attempts: z.number().int(),
});

export const integrationsPhaseSchema = z.enum(["cooldown", "running"]).nullable();

export const integrationsSnapshotSchema = z.object({
  jobs: z.array(integrationQueueJobSchema),
  activeJobId: z.number().int().nullable(),
  phase: integrationsPhaseSchema,
  activeStep: z.string().nullable(),
});
export const integrationsListResultSchema = createIpcResultSchema(integrationsSnapshotSchema);

export type IntegrationJobType = z.infer<typeof integrationJobTypeSchema>;
export type IntegrationQueueJob = z.infer<typeof integrationQueueJobSchema>;
export type IntegrationsPhase = z.infer<typeof integrationsPhaseSchema>;
export type IntegrationsSnapshot = z.infer<typeof integrationsSnapshotSchema>;

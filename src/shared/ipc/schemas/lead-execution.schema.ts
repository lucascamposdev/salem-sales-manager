import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";
import { leadTemperatureCodeSchema } from "./leads.schema";
import { noteContentBlockSchema } from "./notes.schema";
import { stageMoveStepSchema } from "./lead-stage-move.schema";

export const leadExecutionTagRefSchema = z.object({
  id: z.number().int(),
  title: z.string(),
});

export const leadExecutionNoteCreateSchema = z.object({
  title: z.string(),
  content: z.array(noteContentBlockSchema),
});

export const leadExecutionNoteUpdateSchema = z.object({
  noteId: z.string(),
  title: z.string(),
  content: z.array(noteContentBlockSchema),
});

export const leadExecutionWhatsappMessageSchema = z.object({
  phone: z.string(),
  message: z.string(),
});

export const leadExecutionUpdatePayloadSchema = z.object({
  tagsToAdd: z.array(leadExecutionTagRefSchema),
  tagsToRemove: z.array(leadExecutionTagRefSchema),
  temperature: leadTemperatureCodeSchema.nullable(),
  notesToCreate: z.array(leadExecutionNoteCreateSchema),
  notesToUpdate: z.array(leadExecutionNoteUpdateSchema),
  stageMoveSteps: z.array(stageMoveStepSchema),
  whatsappMessage: leadExecutionWhatsappMessageSchema.nullable(),
});

export const executionsSaveLeadExecutionRequestSchema = z.object({
  leadId: z.number().int(),
  leadExternalId: z.string(),
  payload: leadExecutionUpdatePayloadSchema,
});
export const executionsSaveLeadExecutionResponseSchema = z.undefined();
export const executionsSaveLeadExecutionResultSchema = createIpcResultSchema(
  executionsSaveLeadExecutionResponseSchema,
);

export type LeadExecutionTagRef = z.infer<typeof leadExecutionTagRefSchema>;
export type LeadExecutionUpdatePayload = z.infer<typeof leadExecutionUpdatePayloadSchema>;
export type ExecutionsSaveLeadExecutionRequest = z.infer<typeof executionsSaveLeadExecutionRequestSchema>;

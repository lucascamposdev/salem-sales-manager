import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";
import { stageLeadTagSchema } from "./stage.schema";

export const tagsListResponseSchema = z.array(stageLeadTagSchema);
export const tagsListResultSchema = createIpcResultSchema(tagsListResponseSchema);

export const tagsAddToLeadRequestSchema = z.object({
  leadId: z.number().int(),
  leadExternalId: z.string(),
  tagId: z.number().int(),
});
export const tagsAddToLeadResponseSchema = z.array(stageLeadTagSchema);
export const tagsAddToLeadResultSchema = createIpcResultSchema(tagsAddToLeadResponseSchema);

export const tagsRemoveFromLeadRequestSchema = tagsAddToLeadRequestSchema;
export const tagsRemoveFromLeadResponseSchema = z.array(stageLeadTagSchema);
export const tagsRemoveFromLeadResultSchema = createIpcResultSchema(tagsRemoveFromLeadResponseSchema);

export type TagsListResponse = z.infer<typeof tagsListResponseSchema>;
export type TagsAddToLeadRequest = z.infer<typeof tagsAddToLeadRequestSchema>;
export type TagsAddToLeadResponse = z.infer<typeof tagsAddToLeadResponseSchema>;
export type TagsRemoveFromLeadRequest = z.infer<typeof tagsRemoveFromLeadRequestSchema>;
export type TagsRemoveFromLeadResponse = z.infer<typeof tagsRemoveFromLeadResponseSchema>;

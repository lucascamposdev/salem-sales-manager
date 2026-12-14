import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const whatsappTemplateSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  content: z.string(),
  createdAt: z.string(),
});

export const whatsappTemplatesListRequestSchema = z.undefined();
export const whatsappTemplatesListResponseSchema = z.array(whatsappTemplateSchema);
export const whatsappTemplatesListResultSchema = createIpcResultSchema(whatsappTemplatesListResponseSchema);

export const whatsappTemplatesCreateRequestSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
});
export const whatsappTemplatesCreateResponseSchema = whatsappTemplateSchema;
export const whatsappTemplatesCreateResultSchema = createIpcResultSchema(whatsappTemplatesCreateResponseSchema);

export const whatsappTemplatesUpdateRequestSchema = z.object({
  id: z.number().int(),
  title: z.string().min(1),
  content: z.string().min(1),
});
export const whatsappTemplatesUpdateResponseSchema = whatsappTemplateSchema;
export const whatsappTemplatesUpdateResultSchema = createIpcResultSchema(whatsappTemplatesUpdateResponseSchema);

export const whatsappTemplatesDeleteRequestSchema = z.object({
  id: z.number().int(),
});
export const whatsappTemplatesDeleteResponseSchema = z.undefined();
export const whatsappTemplatesDeleteResultSchema = createIpcResultSchema(whatsappTemplatesDeleteResponseSchema);

export type WhatsappTemplate = z.infer<typeof whatsappTemplateSchema>;
export type WhatsappTemplatesCreateRequest = z.infer<typeof whatsappTemplatesCreateRequestSchema>;
export type WhatsappTemplatesUpdateRequest = z.infer<typeof whatsappTemplatesUpdateRequestSchema>;
export type WhatsappTemplatesDeleteRequest = z.infer<typeof whatsappTemplatesDeleteRequestSchema>;

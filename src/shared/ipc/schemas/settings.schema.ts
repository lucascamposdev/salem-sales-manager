import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const settingsGetRequestSchema = z.undefined();
export const settingsGetResponseSchema = z.object({
  defaultLeadCount: z.number().int().positive(),
  autoStartCalls: z.boolean(),
  whatsappToken: z.string(),
  whatsappInstanceId: z.string(),
  whatsappAlwaysSendMessage: z.boolean(),
});
export const settingsGetResultSchema = createIpcResultSchema(settingsGetResponseSchema);

export const settingsUpdateRequestSchema = z.object({
  defaultLeadCount: z.number().int().positive(),
  autoStartCalls: z.boolean(),
  whatsappToken: z.string(),
  whatsappInstanceId: z.string(),
  whatsappAlwaysSendMessage: z.boolean(),
});
export const settingsUpdateResponseSchema = z.undefined();
export const settingsUpdateResultSchema = createIpcResultSchema(settingsUpdateResponseSchema);

export type SettingsGetResponse = z.infer<typeof settingsGetResponseSchema>;
export type SettingsUpdateRequest = z.infer<typeof settingsUpdateRequestSchema>;

import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const whatsappTestConnectionRequestSchema = z.object({
  token: z.string().min(1),
  instanceId: z.string().min(1),
});
export const whatsappTestConnectionResponseSchema = z.object({
  connected: z.boolean(),
});
export const whatsappTestConnectionResultSchema = createIpcResultSchema(whatsappTestConnectionResponseSchema);

export type WhatsappTestConnectionRequest = z.infer<typeof whatsappTestConnectionRequestSchema>;
export type WhatsappTestConnectionResponse = z.infer<typeof whatsappTestConnectionResponseSchema>;

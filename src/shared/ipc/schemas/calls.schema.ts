import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const callsSipConfigSchema = z.object({
  extension: z.string(),
  password: z.string(),
  domain: z.string(),
});
export const callsGetSipConfigResultSchema = createIpcResultSchema(callsSipConfigSchema);

export const callsStartRequestSchema = z.object({
  phone: z.string(),
  leadExternalId: z.string(),
});
export const callsStartResponseSchema = z.object({
  id: z.string(),
  externalVoipId: z.string().nullable(),
});
export const callsStartResultSchema = createIpcResultSchema(callsStartResponseSchema);

export const callsHangupRequestSchema = z.object({
  externalVoipId: z.string(),
});
export const callsHangupResponseSchema = z.undefined();
export const callsHangupResultSchema = createIpcResultSchema(callsHangupResponseSchema);

export type CallsSipConfig = z.infer<typeof callsSipConfigSchema>;
export type CallsStartRequest = z.infer<typeof callsStartRequestSchema>;
export type CallsStartResponse = z.infer<typeof callsStartResponseSchema>;
export type CallsHangupRequest = z.infer<typeof callsHangupRequestSchema>;

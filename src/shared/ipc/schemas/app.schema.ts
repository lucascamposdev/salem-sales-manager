import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const appGetVersionRequestSchema = z.undefined();
export const appGetVersionResponseSchema = z.object({
  version: z.string().min(1),
});
export const appGetVersionResultSchema = createIpcResultSchema(appGetVersionResponseSchema);

export const appEchoRequestSchema = z.object({
  message: z.string().min(1).max(500),
});
export const appEchoResponseSchema = z.object({
  message: z.string(),
  receivedAt: z.string(),
});
export const appEchoResultSchema = createIpcResultSchema(appEchoResponseSchema);

export type AppGetVersionResponse = z.infer<typeof appGetVersionResponseSchema>;
export type AppEchoRequest = z.infer<typeof appEchoRequestSchema>;
export type AppEchoResponse = z.infer<typeof appEchoResponseSchema>;

import { z, type ZodType } from "zod";
import { serializableIpcErrorSchema } from "./ipc-error";

export function createIpcResultSchema<T extends ZodType>(dataSchema: T) {
  return z.discriminatedUnion("ok", [
    z.object({ ok: z.literal(true), data: dataSchema }),
    z.object({ ok: z.literal(false), error: serializableIpcErrorSchema }),
  ]);
}

export type IpcResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

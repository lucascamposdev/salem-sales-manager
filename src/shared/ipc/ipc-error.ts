import { z, ZodError } from "zod";

export const serializableIpcErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
});

export type SerializableIpcError = z.infer<typeof serializableIpcErrorSchema>;

export class IpcHandlerError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "IpcHandlerError";
  }
}

const MAX_ERROR_MESSAGE_LENGTH = 160;

function toCleanMessage(error: Error): string {
  const firstLine = error.message.split("\n")[0]?.trim();
  const summary = firstLine && firstLine.length > 0 ? firstLine : "Falha inesperada.";
  const truncated =
    summary.length > MAX_ERROR_MESSAGE_LENGTH ? `${summary.slice(0, MAX_ERROR_MESSAGE_LENGTH)}…` : summary;
  return `${truncated} Tente novamente.`;
}

export function toSerializableIpcError(error: unknown): SerializableIpcError {
  if (error instanceof IpcHandlerError) {
    return { code: error.code, message: error.message };
  }
  if (error instanceof ZodError) {
    return { code: "INVALID_PAYLOAD", message: "Payload inválido para este canal." };
  }
  if (error instanceof Error) {
    return { code: "UNEXPECTED_ERROR", message: toCleanMessage(error) };
  }
  return { code: "UNEXPECTED_ERROR", message: "Erro inesperado ao processar a solicitação. Tente novamente." };
}

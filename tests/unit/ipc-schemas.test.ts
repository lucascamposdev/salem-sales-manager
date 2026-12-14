import { describe, expect, it } from "vitest";
import {
  appEchoRequestSchema,
  appEchoResultSchema,
  appGetVersionResultSchema,
} from "@shared/ipc/schemas/app.schema";

describe("app IPC schemas", () => {
  it("aceita um payload válido de app:echo", () => {
    const parsed = appEchoRequestSchema.parse({ message: "olá" });
    expect(parsed.message).toBe("olá");
  });

  it("rejeita payload vazio de app:echo", () => {
    expect(() => appEchoRequestSchema.parse({ message: "" })).toThrow();
  });

  it("rejeita payload sem a propriedade message", () => {
    expect(() => appEchoRequestSchema.parse({})).toThrow();
  });

  it("valida um resultado de sucesso de app:getVersion", () => {
    const parsed = appGetVersionResultSchema.parse({ ok: true, data: { version: "0.1.0" } });
    expect(parsed.ok).toBe(true);
  });

  it("valida um resultado de erro de app:echo", () => {
    const parsed = appEchoResultSchema.parse({
      ok: false,
      error: { code: "INVALID_PAYLOAD", message: "Payload inválido." },
    });
    expect(parsed.ok).toBe(false);
  });
});

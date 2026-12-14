import { describe, expect, it } from "vitest";
import { decideMessageTemplate } from "@modules/workflow/domain/decide-message-template";

describe("decideMessageTemplate", () => {
  it("seleciona Template A quando houver contato humano em qualquer tentativa", () => {
    const result = decideMessageTemplate(["NO_ANSWER", "HUMAN_CONTACT", "VOICEMAIL"]);
    expect(result).toEqual({ consolidatedResult: "HUMAN_CONTACT", templateCategory: "A" });
  });

  it("seleciona Template B quando as três tentativas forem caixa postal", () => {
    const result = decideMessageTemplate(["VOICEMAIL", "VOICEMAIL", "VOICEMAIL"]);
    expect(result).toEqual({ consolidatedResult: "NO_CONTACT", templateCategory: "B" });
  });

  it("seleciona Template B quando as três tentativas forem ausência de contato confirmada", () => {
    const result = decideMessageTemplate(["NO_ANSWER", "VOICEMAIL", "NO_ANSWER"]);
    expect(result).toEqual({ consolidatedResult: "NO_CONTACT", templateCategory: "B" });
  });

  it("não decide template quando houver falha técnica, mesmo sem contato humano", () => {
    const result = decideMessageTemplate(["FAILED", "VOICEMAIL", "VOICEMAIL"]);
    expect(result).toEqual({ consolidatedResult: "INCONCLUSIVE", templateCategory: null });
  });

  it("não decide template quando o resultado for desconhecido (sem AMD disponível)", () => {
    const result = decideMessageTemplate(["UNKNOWN", "UNKNOWN", "UNKNOWN"]);
    expect(result).toEqual({ consolidatedResult: "INCONCLUSIVE", templateCategory: null });
  });

  it("rejeita entradas com número de tentativas diferente de três", () => {
    expect(() => decideMessageTemplate(["VOICEMAIL", "VOICEMAIL"])).toThrow();
  });
});

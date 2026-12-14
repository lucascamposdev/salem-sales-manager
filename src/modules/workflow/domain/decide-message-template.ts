import type { CallOutcome } from "@modules/telephony/domain/telephony-provider.interface";

export type ConsolidatedResult = "HUMAN_CONTACT" | "NO_CONTACT" | "INCONCLUSIVE";
export type MessageTemplateCategory = "A" | "B";

export interface MessageDecision {
  consolidatedResult: ConsolidatedResult;
  templateCategory: MessageTemplateCategory | null;
}

const NON_HUMAN_CONFIRMED_OUTCOMES: readonly CallOutcome[] = ["VOICEMAIL", "NO_ANSWER"];

export function decideMessageTemplate(callOutcomes: readonly CallOutcome[]): MessageDecision {
  if (callOutcomes.length !== 3) {
    throw new Error("A decisão de template exige exatamente três resultados de chamada.");
  }

  const hasHumanContact = callOutcomes.some((outcome) => outcome === "HUMAN_CONTACT");
  if (hasHumanContact) {
    return { consolidatedResult: "HUMAN_CONTACT", templateCategory: "A" };
  }

  const allNonHumanConfirmed = callOutcomes.every((outcome) =>
    NON_HUMAN_CONFIRMED_OUTCOMES.includes(outcome),
  );
  if (allNonHumanConfirmed) {
    return { consolidatedResult: "NO_CONTACT", templateCategory: "B" };
  }

  return { consolidatedResult: "INCONCLUSIVE", templateCategory: null };
}

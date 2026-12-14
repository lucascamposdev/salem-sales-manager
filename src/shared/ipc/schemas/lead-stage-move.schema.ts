import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const STAGE_TITLES = [
  "Desqualificado",
  "Entrada",
  "Tentativa de conexão",
  "Conexão estabelecida",
  "Reunião agendada (SQL)",
  "No Show",
  "Reunião realizada (SAL)",
] as const;
export type StageTitle = (typeof STAGE_TITLES)[number];

export const STAGE_TRANSITIONS: Record<StageTitle, StageTitle[]> = {
  Desqualificado: ["Entrada"],
  Entrada: ["Tentativa de conexão"],
  "Tentativa de conexão": ["Desqualificado", "Conexão estabelecida"],
  "Conexão estabelecida": ["Desqualificado", "Reunião agendada (SQL)"],
  "Reunião agendada (SQL)": ["Desqualificado", "No Show", "Reunião realizada (SAL)"],
  "No Show": ["Desqualificado", "Reunião agendada (SQL)"],
  "Reunião realizada (SAL)": [],
};

export const UNSELECTABLE_TARGET_STAGES: ReadonlySet<StageTitle> = new Set(["Reunião realizada (SAL)"]);

export type StageTransitionKind = "PLAIN" | "DISQUALIFY" | "SCHEDULE_MEETING" | "NO_SHOW";

export function getStageTransitionKind(target: StageTitle): StageTransitionKind {
  if (target === "Desqualificado") {
    return "DISQUALIFY";
  }
  if (target === "Reunião agendada (SQL)") {
    return "SCHEDULE_MEETING";
  }
  if (target === "No Show") {
    return "NO_SHOW";
  }
  return "PLAIN";
}

export function findStagePath(from: StageTitle, to: StageTitle): StageTitle[] | null {
  if (from === to) {
    return [];
  }

  const queue: StageTitle[][] = [[from]];
  const visited = new Set<StageTitle>([from]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1]!;

    for (const next of STAGE_TRANSITIONS[current]) {
      if (visited.has(next)) {
        continue;
      }
      const nextPath = [...path, next];
      if (next === to) {
        return nextPath.slice(1);
      }
      visited.add(next);
      queue.push(nextPath);
    }
  }

  return null;
}

export const LOSS_REASONS = [
  "Adolescente/Criança",
  "Blocklist",
  "Cliente",
  "Cliente oculto",
  "Contatos inválidos",
  "Deixou de responder",
  "Duplicado",
  "Engano/Não Lembra",
  "Ex-cliente (detrator)",
  "Nunca respondeu",
  "Pessoa Física",
  "Recovery",
  "Sem autoridade",
  "Sem budget",
  "Sem interesse",
  "Sem timing",
  "Serviço fora de escopo",
  "SPAM",
] as const;
export const lossReasonSchema = z.enum(LOSS_REASONS);
export type LossReason = z.infer<typeof lossReasonSchema>;

export const NO_SHOW_REASON_CODES = ["NO_RESPONSE", "SCHEDULE_CONFLICT", "EMERGENCY", "TECHNICAL_ISSUE", "OTHER"] as const;
export const noShowReasonCodeSchema = z.enum(NO_SHOW_REASON_CODES);
export type NoShowReasonCode = z.infer<typeof noShowReasonCodeSchema>;

export interface NoShowReasonOption {
  code: NoShowReasonCode;
  title: string;
}

export const NO_SHOW_REASON_OPTIONS: NoShowReasonOption[] = [
  { code: "NO_RESPONSE", title: "Sem resposta" },
  { code: "SCHEDULE_CONFLICT", title: "Conflito de agenda" },
  { code: "EMERGENCY", title: "Emergência" },
  { code: "TECHNICAL_ISSUE", title: "Problema técnico" },
  { code: "OTHER", title: "Outro" },
];

export const stageMoveStepSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("PLAIN"),
    targetStageTitle: z.enum(STAGE_TITLES),
  }),
  z.object({
    kind: z.literal("DISQUALIFY"),
    targetStageTitle: z.enum(STAGE_TITLES),
    reason: lossReasonSchema,
    description: z.string().optional(),
  }),
  z.object({
    kind: z.literal("SCHEDULE_MEETING"),
    targetStageTitle: z.enum(STAGE_TITLES),
    meetingDateTime: z.string(),
  }),
  z.object({
    kind: z.literal("NO_SHOW"),
    targetStageTitle: z.enum(STAGE_TITLES),
    noShowReason: noShowReasonCodeSchema,
    noShowNotes: z.string().optional(),
  }),
]);
export type StageMoveStep = z.infer<typeof stageMoveStepSchema>;

export const leadsMoveStageRequestSchema = z.object({
  leadId: z.number().int(),
  leadExternalId: z.string(),
  steps: z.array(stageMoveStepSchema).min(1),
});
export const leadsMoveStageResponseSchema = z.object({
  finalStageTitle: z.string(),
});
export const leadsMoveStageResultSchema = createIpcResultSchema(leadsMoveStageResponseSchema);

export type LeadsMoveStageRequest = z.infer<typeof leadsMoveStageRequestSchema>;
export type LeadsMoveStageResponse = z.infer<typeof leadsMoveStageResponseSchema>;

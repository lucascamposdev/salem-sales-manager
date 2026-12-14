import { join } from "node:path";
import {
  createCustomFieldValueForLead,
  disqualifyLead,
  moveLeadColumn,
} from "@modules/crm/infrastructure/adapters/playwright/leads-api";
import { retryForever } from "@modules/crm/infrastructure/adapters/playwright/http-retry";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import {
  STAGE_TITLES,
  STAGE_TRANSITIONS,
  type StageMoveStep,
  type StageTitle,
} from "@shared/ipc/schemas/lead-stage-move.schema";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";
import { withCrmConnection } from "./crm-connection-queue";

const CLOSER_CUSTOM_FIELD_ID = "84546070-8d46-4b5f-84b7-96ab1fbc9570";
const MEETING_DATETIME_CUSTOM_FIELD_ID = "c12f3304-15d0-494b-ac9b-b49d239d3142";

function isStageTitle(value: string): value is StageTitle {
  return (STAGE_TITLES as readonly string[]).includes(value);
}

function withStore<T>(run: (store: ReturnType<typeof createCrmDataStore>) => T): T {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    return run(store);
  } finally {
    store.close();
  }
}

async function executeHop(leadId: number, leadExternalId: string, hop: StageMoveStep): Promise<string> {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  let currentStageTitle: string;
  let currentStageExternalId: string;
  let toColumnId: string;
  let toStageId: number;

  try {
    const lead = store.getLeadById(leadId);
    if (!lead) {
      throw new Error(`Lead ${String(leadId)} não encontrado no cache local.`);
    }
    currentStageTitle = lead.stageTitle;

    if (!isStageTitle(currentStageTitle)) {
      throw new Error(`Etapa atual desconhecida: "${currentStageTitle}".`);
    }
    const validNextStages: readonly StageTitle[] = STAGE_TRANSITIONS[currentStageTitle];
    if (!validNextStages.includes(hop.targetStageTitle)) {
      throw new Error(
        `Transição inválida: "${currentStageTitle}" não pode ir direto pra "${hop.targetStageTitle}" ` +
          "(o lead pode ter sido movido por fora desde que o plano foi montado).",
      );
    }

    const resolvedCurrentExternalId = store.getStageExternalIdByTitle(currentStageTitle);
    const resolvedToColumnId = store.getStageExternalIdByTitle(hop.targetStageTitle);
    const resolvedToStageId = store.getStageIdByTitle(hop.targetStageTitle);
    if (!resolvedCurrentExternalId || !resolvedToColumnId || resolvedToStageId === null) {
      throw new Error(`Não foi possível resolver os external_id das etapas "${currentStageTitle}"/"${hop.targetStageTitle}".`);
    }
    currentStageExternalId = resolvedCurrentExternalId;
    toColumnId = resolvedToColumnId;
    toStageId = resolvedToStageId;
  } finally {
    store.close();
  }

  switch (hop.kind) {
    case "PLAIN":
      await retryForever(() => withCrmConnection((connection) => moveLeadColumn(connection.context, leadExternalId, toColumnId)));
      break;

    case "DISQUALIFY":
      await retryForever(() =>
        withCrmConnection((connection) => disqualifyLead(connection.context, leadExternalId, hop.reason, hop.description)),
      );
      break;

    case "NO_SHOW":
      await retryForever(() =>
        withCrmConnection((connection) =>
          moveLeadColumn(connection.context, leadExternalId, toColumnId, {
            noShowReason: hop.noShowReason,
            noShowNotes: hop.noShowNotes,
          }),
        ),
      );
      break;

    case "SCHEDULE_MEETING": {
      const closerExternalId = withStore((store) => store.getSessionUserExternalId());
      if (!closerExternalId) {
        throw new Error("Usuário logado não encontrado no cache local — sincronize o CRM antes de agendar a reunião.");
      }

      await withCrmConnection((connection) =>
        createCustomFieldValueForLead(connection.context, {
          cardCustomFieldsId: CLOSER_CUSTOM_FIELD_ID,
          columnId: currentStageExternalId,
          cardId: leadExternalId,
          listValues: [closerExternalId],
        }),
      );
      await withCrmConnection((connection) =>
        createCustomFieldValueForLead(connection.context, {
          cardCustomFieldsId: MEETING_DATETIME_CUSTOM_FIELD_ID,
          columnId: currentStageExternalId,
          cardId: leadExternalId,
          dateValue: hop.meetingDateTime,
        }),
      );

      await retryForever(() => withCrmConnection((connection) => moveLeadColumn(connection.context, leadExternalId, toColumnId)));
      break;
    }
  }

  withStore((store) => store.setLeadStage(leadId, toStageId));
  return hop.targetStageTitle;
}

export async function moveLeadStage(
  leadId: number,
  leadExternalId: string,
  initialSteps: StageMoveStep[],
  onProgress: (step: string) => void,
  onStepComplete: (remainingSteps: StageMoveStep[]) => void,
): Promise<string> {
  let steps = initialSteps;
  let finalStageTitle: string | null = null;

  while (steps.length > 0) {
    const [hop, ...rest] = steps;
    onProgress(`Movendo para "${hop!.targetStageTitle}"`);
    finalStageTitle = await executeHop(leadId, leadExternalId, hop!);
    steps = rest;
    onStepComplete(steps);
  }

  if (finalStageTitle === null) {
    throw new Error("moveLeadStage chamado sem nenhum passo.");
  }
  return finalStageTitle;
}

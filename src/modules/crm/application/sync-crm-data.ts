import type { BrowserContext } from "playwright";
import {
  fetchAllCardsForColumn,
  fetchBoards,
  fetchColumns,
  fetchCurrentUser,
  fetchFilters,
} from "../infrastructure/adapters/playwright/scrape-crm-board-data";
import { createCrmDataStore, type EntitySyncCounts } from "../infrastructure/persistence/crm-data-store";
import { formatPhoneNumber, normalizeCountry, translateTemperature } from "../infrastructure/mappers/normalize-lead-fields";

export const IN_SCOPE_PIPELINE_TITLES = ["OUTBOUND"];

export interface CrmSyncSummary {
  pipelines: EntitySyncCounts;
  stages: EntitySyncCounts;
  leads: EntitySyncCounts;
  filters: EntitySyncCounts;
}

export type CrmSyncPhase = "pipelines" | "filters" | "stages" | "leads";

export interface CrmSyncProgressEvent {
  phase: CrmSyncPhase;
  message: string;
}

export async function syncCrmData(
  context: BrowserContext,
  databaseFilePath: string,
  onProgress?: (event: CrmSyncProgressEvent) => void,
): Promise<CrmSyncSummary> {
  const store = createCrmDataStore(databaseFilePath);

  try {
    const currentUser = await fetchCurrentUser(context);
    store.setSessionUser({ externalId: currentUser.id, name: currentUser.name, email: currentUser.email });

    onProgress?.({ phase: "pipelines", message: "Sincronizando pipelines..." });
    const boards = await fetchBoards(context);
    const inScopeBoards = boards.filter((board) => IN_SCOPE_PIPELINE_TITLES.includes(board.title));

    const { idByTitle: pipelineIdByTitle, counts: pipelineCounts } = store.syncPipelines(
      inScopeBoards.map((board) => ({ externalId: board.id, title: board.title })),
    );

    onProgress?.({ phase: "filters", message: "Sincronizando filtros..." });
    const filters = await fetchFilters(context);
    const { idByExternalId: filterIdByExternalId, counts: filterCounts } = store.syncFilters(
      filters.map((filter) => ({ externalId: filter.id, name: filter.name, ownerId: filter.ownerId })),
    );

    const seenLeadExternalIds = new Set<string>();
    const inScopeStageIds: number[] = [];
    const stageCounts: EntitySyncCounts = { created: 0, updated: 0, removed: 0 };
    const leadCounts: EntitySyncCounts = { created: 0, updated: 0, removed: 0 };

    for (const board of inScopeBoards) {
      const pipelineId = pipelineIdByTitle.get(board.title);
      if (pipelineId === undefined) {
        continue;
      }

      onProgress?.({ phase: "stages", message: `Sincronizando etapas de "${board.title}"...` });
      const columns = await fetchColumns(context, board.id);
      const { idByTitle: stageIdByTitle, counts: thisBoardStageCounts } = store.syncStages(
        pipelineId,
        columns.map((column) => ({ externalId: column.id, title: column.title, order: column.order })),
      );
      stageCounts.created += thisBoardStageCounts.created;
      stageCounts.updated += thisBoardStageCounts.updated;
      stageCounts.removed += thisBoardStageCounts.removed;

      const boardColumnIds: string[] = [];

      for (const column of columns) {
        const stageId = stageIdByTitle.get(column.title);
        if (stageId === undefined) {
          continue;
        }
        inScopeStageIds.push(stageId);
        boardColumnIds.push(column.id);

        onProgress?.({ phase: "leads", message: `Sincronizando leads de "${column.title}"...` });
        const cards = await fetchAllCardsForColumn(context, column.id);
        for (const card of cards) {
          if (card.owner.id !== currentUser.id) {
            continue;
          }

          const temperatureId = card.temperature ? store.upsertTemperature(translateTemperature(card.temperature)) : null;

          const outcome = store.upsertLead({
            externalId: card.id,
            company: card.companyName,
            country: normalizeCountry(card.companyNationality),
            name: card.title,
            number: formatPhoneNumber(card.phone),
            temperatureId,
            stageId,
            ownerId: card.owner.id,
            createdAt: card.createdAt,
            updatedAt: card.columnUpdatedAt ?? card.createdAt,
          });
          if (outcome === "created") {
            leadCounts.created += 1;
          } else if (outcome === "updated") {
            leadCounts.updated += 1;
          }

          const tagIds = card.tags.map((tag) => store.upsertTag(tag.tagTitle, tag.tagColor));
          store.setLeadTags(card.id, tagIds);

          seenLeadExternalIds.add(card.id);
        }
      }

      for (const filter of filters) {
        const filterId = filterIdByExternalId.get(filter.id);
        if (filterId === undefined) {
          continue;
        }

        onProgress?.({ phase: "filters", message: `Aplicando filtro "${filter.name}"...` });
        const matchedLeadExternalIds = new Set<string>();
        for (const columnId of boardColumnIds) {
          const cards = await fetchAllCardsForColumn(context, columnId, filter.id);
          for (const card of cards) {
            if (card.owner.id !== currentUser.id) {
              continue;
            }
            matchedLeadExternalIds.add(card.id);
          }
        }
        store.setFilterLeads(filterId, pipelineId, [...matchedLeadExternalIds]);
      }
    }

    onProgress?.({ phase: "leads", message: "Removendo leads desatualizados..." });
    leadCounts.removed = store.deleteStaleLeads(inScopeStageIds, seenLeadExternalIds);

    return {
      pipelines: pipelineCounts,
      stages: stageCounts,
      leads: leadCounts,
      filters: filterCounts,
    };
  } finally {
    store.close();
  }
}

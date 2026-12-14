import { join } from "node:path";
import {
  addTagToLead as addTagToLeadApi,
  fetchAllTags,
  removeTagFromLead as removeTagFromLeadApi,
} from "@modules/crm/infrastructure/adapters/playwright/tags-api";
import { retryForever } from "@modules/crm/infrastructure/adapters/playwright/http-retry";
import { createCrmDataStore, type StageLeadTag } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { IN_SCOPE_PIPELINE_TITLES } from "@modules/crm/application/sync-crm-data";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";
import { withCrmConnection } from "./crm-connection-queue";

export async function syncAllTags(onProgress?: (step: string) => void): Promise<void> {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    const boardExternalId = store.getPipelineExternalId(IN_SCOPE_PIPELINE_TITLES[0]!);
    if (!boardExternalId) {
      throw new Error("Pipeline ainda não sincronizado — não é possível buscar as tags.");
    }

    await withCrmConnection(async (connection) => {
      onProgress?.("Integrando Tags");
      const tags = await fetchAllTags(connection.context, boardExternalId);
      store.syncTags(tags.map((tag) => ({ externalId: tag.id, title: tag.title, color: tag.color })));
    });

    store.markTagsSyncedToday();
  } finally {
    store.close();
  }
}

export async function addLeadTag(leadId: number, leadExternalId: string, tagId: number): Promise<StageLeadTag[]> {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    const tagExternalId = store.getTagExternalId(tagId);
    if (!tagExternalId) {
      throw new Error(`Tag ${String(tagId)} sem external_id — rode a sincronização de tags antes.`);
    }

    await retryForever(() =>
      withCrmConnection((connection) => addTagToLeadApi(connection.context, leadExternalId, tagExternalId)),
    );

    store.addLeadTagLocal(leadId, tagId);
    return store.getLeadTags(leadId);
  } finally {
    store.close();
  }
}

export async function removeLeadTag(leadId: number, leadExternalId: string, tagId: number): Promise<StageLeadTag[]> {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    const tagExternalId = store.getTagExternalId(tagId);
    if (!tagExternalId) {
      throw new Error(`Tag ${String(tagId)} sem external_id — rode a sincronização de tags antes.`);
    }

    await retryForever(() =>
      withCrmConnection((connection) => removeTagFromLeadApi(connection.context, leadExternalId, tagExternalId)),
    );

    store.removeLeadTagLocal(leadId, tagId);
    return store.getLeadTags(leadId);
  } finally {
    store.close();
  }
}

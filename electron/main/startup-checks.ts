import { join } from "node:path";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { IN_SCOPE_PIPELINE_TITLES } from "@modules/crm/application/sync-crm-data";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";

export function runStartupChecks(): void {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    store.ensureDailyReset();

    if (!store.isTagsSyncedToday()) {
      const boardExternalId = store.getPipelineExternalId(IN_SCOPE_PIPELINE_TITLES[0]!);
      if (boardExternalId) {
        store.enqueueGlobalIntegrationJob("SYNC_TAGS", "Tags");
      }
    }
  } finally {
    store.close();
  }
}

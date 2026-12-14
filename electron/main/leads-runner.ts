import { join } from "node:path";
import { updateLeadTemperature as updateLeadTemperatureApi } from "@modules/crm/infrastructure/adapters/playwright/leads-api";
import { retryForever } from "@modules/crm/infrastructure/adapters/playwright/http-retry";
import { translateTemperature } from "@modules/crm/infrastructure/mappers/normalize-lead-fields";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";
import { withCrmConnection } from "./crm-connection-queue";

export async function updateLeadTemperature(
  leadId: number,
  leadExternalId: string,
  temperature: string,
): Promise<string> {
  await retryForever(() =>
    withCrmConnection((connection) => updateLeadTemperatureApi(connection.context, leadExternalId, temperature)),
  );

  const title = translateTemperature(temperature);
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    const temperatureId = store.upsertTemperature(title);
    store.setLeadTemperature(leadId, temperatureId);
  } finally {
    store.close();
  }
  return title;
}

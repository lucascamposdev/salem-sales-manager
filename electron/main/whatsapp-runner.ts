import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { createWApiProvider } from "@modules/whatsapp/infrastructure/adapters/wapi/wapi-provider";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";

function withStore<T>(run: (store: ReturnType<typeof createCrmDataStore>) => T): T {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    return run(store);
  } finally {
    store.close();
  }
}

export async function sendLeadWhatsappMessage(phone: string, message: string): Promise<void> {
  const { token, instanceId } = withStore((store) => ({
    token: store.getWhatsappToken(),
    instanceId: store.getWhatsappInstanceId(),
  }));
  const provider = createWApiProvider({ token, instanceId });
  await provider.sendText({ phone, message, externalId: randomUUID() });
}

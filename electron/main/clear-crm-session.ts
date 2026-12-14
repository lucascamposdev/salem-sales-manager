import { join } from "node:path";
import { createCrmSessionStore } from "@modules/crm/infrastructure/persistence/crm-session-store";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";

export function clearCrmSession(): void {
  const dataDirectory = resolveCrmDataDirectory();
  const sessionStore = createCrmSessionStore(join(dataDirectory, "crm-session.sqlite"));
  sessionStore.clear();
}

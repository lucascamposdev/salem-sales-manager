import { join } from "node:path";
import {
  ensureCrmConnection,
  type CrmConnection,
} from "@modules/crm/infrastructure/adapters/playwright/crm-connection";
import { createCrmSessionStore } from "@modules/crm/infrastructure/persistence/crm-session-store";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";
import { notifyLoginRequiredElectron, waitForManualLoginConfirmationElectron } from "./windows/login-confirmation-window";

let queue: Promise<unknown> = Promise.resolve();

function withQueue<T>(run: () => Promise<T>): Promise<T> {
  const result = queue.then(run, run);
  queue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export function withCrmConnection<T>(
  run: (connection: CrmConnection, dataDirectory: string) => Promise<T>,
): Promise<T> {
  return withQueue(async () => {
    const dataDirectory = resolveCrmDataDirectory();
    const sessionStore = createCrmSessionStore(join(dataDirectory, "crm-session.sqlite"));
    const connection = await ensureCrmConnection(
      sessionStore,
      waitForManualLoginConfirmationElectron,
      notifyLoginRequiredElectron,
    );

    try {
      return await run(connection, dataDirectory);
    } finally {
      await connection.context.close();
      await connection.browser.close();
    }
  });
}

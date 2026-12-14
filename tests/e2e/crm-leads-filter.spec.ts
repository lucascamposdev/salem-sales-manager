import { join } from "node:path";
import { test, expect } from "@playwright/test";
import { createCrmSessionStore } from "@modules/crm/infrastructure/persistence/crm-session-store";
import { ensureCrmConnection } from "@modules/crm/infrastructure/adapters/playwright/crm-connection";
import { readLeadsFilterOptions } from "@modules/crm/infrastructure/adapters/playwright/read-leads-filter-options";

test("abre o filtro de leads do CRM e lista as opções do popup", async () => {
  const sessionStore = createCrmSessionStore(join(process.cwd(), "data", "crm-session.sqlite"));
  const connection = await ensureCrmConnection(sessionStore);

  try {
    const options = await readLeadsFilterOptions(connection.page);
    console.log("Opções encontradas no popup do filtro:", options);
    expect(options.length).toBeGreaterThan(0);
  } finally {
    await connection.context.close();
    await connection.browser.close();
  }
});

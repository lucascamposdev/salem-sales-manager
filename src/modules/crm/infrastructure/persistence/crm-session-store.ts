import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

export interface CrmSessionStore {
  load(): string | null;
  save(storageStateJson: string): void;
  clear(): void;
}

export function createCrmSessionStore(databaseFilePath: string): CrmSessionStore {
  mkdirSync(dirname(databaseFilePath), { recursive: true });

  const db = new DatabaseSync(databaseFilePath);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA busy_timeout = 5000");
  db.exec(`
    CREATE TABLE IF NOT EXISTS crm_session (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      storage_state TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  return {
    load(): string | null {
      const row = db.prepare("SELECT storage_state FROM crm_session WHERE id = 1").get() as
        | { storage_state: string }
        | undefined;
      return row?.storage_state ?? null;
    },

    save(storageStateJson: string): void {
      db.prepare(
        `INSERT INTO crm_session (id, storage_state, updated_at)
         VALUES (1, ?, ?)
         ON CONFLICT(id) DO UPDATE SET storage_state = excluded.storage_state, updated_at = excluded.updated_at`,
      ).run(storageStateJson, new Date().toISOString());
    },

    clear(): void {
      db.prepare("DELETE FROM crm_session WHERE id = 1").run();
    },
  };
}

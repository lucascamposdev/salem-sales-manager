import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

export interface DiscoveredPipeline {
  externalId: string;
  title: string;
}

export interface DiscoveredStage {
  externalId: string;
  title: string;
  order: number;
}

export interface LeadRecord {
  externalId: string;
  company: string;
  country: string | null;
  name: string;
  number: string | null;
  temperatureId: number | null;
  stageId: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiscoveredFilter {
  externalId: string;
  name: string;
  ownerId: string;
}

export interface SessionUser {
  externalId: string;
  name: string;
  email: string;
}

export interface EntitySyncCounts {
  created: number;
  updated: number;
  removed: number;
}

export interface SyncPipelinesResult {
  idByTitle: Map<string, number>;
  counts: EntitySyncCounts;
}

export interface SyncStagesResult {
  idByTitle: Map<string, number>;
  counts: EntitySyncCounts;
}

export interface SyncFiltersResult {
  idByExternalId: Map<string, number>;
  counts: EntitySyncCounts;
}

export type UpsertLeadOutcome = "created" | "updated" | "unchanged";

export interface HomeStageSummary {
  id: number;
  title: string;
  leadCount: number;
}

export interface HomeFilterSummary {
  id: number;
  name: string;
  pipelineTitle: string | null;
  color: string;
  stages: HomeStageSummary[];
}

export interface HomeData {
  userName: string | null;
  filters: HomeFilterSummary[];
}

export interface FilterSetting {
  id: number;
  name: string;
  color: string;
  active: boolean;
}

export interface FilterSettingsPatch {
  color: string;
  active: boolean;
}

export const DEFAULT_FILTER_COLOR = "#71717a";

export interface StageLeadTag {
  id: number;
  title: string;
  color: string | null;
}

export interface StageLeadFilter {
  id: number;
  name: string;
  color: string;
}

export const EXECUTION_PERIODS = ["MORNING", "AFTERNOON", "EVENING"] as const;
export type ExecutionPeriod = (typeof EXECUTION_PERIODS)[number];

export type LeadExecutionsByPeriod = Record<ExecutionPeriod, number>;

export interface StageLead {
  id: number;
  externalId: string;
  company: string;
  country: string | null;
  name: string;
  number: string | null;
  temperatureTitle: string | null;
  stageTitle: string;
  createdAt: string | null;
  updatedAt: string | null;
  executions: LeadExecutionsByPeriod;
  inExecutionQueue: boolean;
  tags: StageLeadTag[];
  filters: StageLeadFilter[];
}

export interface NoteSummaryRecord {
  id: string;
  title: string;
  createdByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NoteDetailRecord extends NoteSummaryRecord {
  content: unknown;
}

export interface WhatsappTemplateRecord {
  id: number;
  title: string;
  content: string;
  createdAt: string;
}

export const DEFAULT_LEAD_COUNT = 25;

export interface ExecutionQueueLead {
  id: number;
  company: string;
  name: string;
  executions: number;
}

export interface LeadSearchResult {
  id: number;
  name: string;
  company: string;
}

export const INTEGRATION_JOB_TYPES = ["FETCH_NOTES", "SYNC_TAGS", "UPDATE_LEAD_EXECUTION"] as const;
export type IntegrationJobType = (typeof INTEGRATION_JOB_TYPES)[number];

export interface DiscoveredTag {
  externalId: string;
  title: string;
  color: string | null;
}

export interface IntegrationQueueJob {
  id: number;
  leadId: number | null;
  leadExternalId: string | null;
  company: string;
  name: string | null;
  jobType: IntegrationJobType;
  attempts: number;
}

export interface CrmDataStore {
  syncPipelines(discovered: DiscoveredPipeline[]): SyncPipelinesResult;
  syncStages(pipelineId: number, discovered: DiscoveredStage[]): SyncStagesResult;
  syncFilters(discovered: DiscoveredFilter[]): SyncFiltersResult;
  setSessionUser(user: SessionUser): void;
  upsertTemperature(title: string): number;
  upsertTag(title: string, color: string | null): number;
  syncTags(discovered: DiscoveredTag[]): EntitySyncCounts;
  isTagsSyncedToday(): boolean;
  markTagsSyncedToday(): void;
  getPipelineExternalId(title: string): string | null;
  getStageExternalIdByTitle(title: string): string | null;
  getStageIdByTitle(title: string): number | null;
  getSessionUserExternalId(): string | null;
  setLeadStage(leadId: number, stageId: number): void;
  enqueueGlobalIntegrationJob(jobType: IntegrationJobType, entityLabel: string): void;
  upsertLead(lead: LeadRecord): UpsertLeadOutcome;
  setLeadTags(leadExternalId: string, tagIds: number[]): void;
  setFilterLeads(filterId: number, pipelineId: number, leadExternalIds: string[]): void;
  deleteStaleLeads(inScopeStageIds: number[], seenExternalIds: Set<string>): number;
  getHomeData(): HomeData;
  listFilterSettings(): FilterSetting[];
  setFilterSettings(filterId: number, patch: FilterSettingsPatch): void;
  getStageLeads(stageId: number, filterId: number): StageLead[];
  getLeadById(leadId: number): StageLead | null;
  searchLeads(query: string): LeadSearchResult[];
  getLeadNotesLastSyncedAt(leadId: number): string | null;
  listLeadNotes(leadId: number): NoteSummaryRecord[];
  getNoteDetail(noteId: string): NoteDetailRecord | null;
  replaceLeadNotesCache(leadId: number, notes: NoteSummaryRecord[]): void;
  upsertNoteDetail(leadId: number, note: NoteDetailRecord): void;
  listAllTags(): StageLeadTag[];
  getTagExternalId(tagId: number): string | null;
  getLeadTags(leadId: number): StageLeadTag[];
  addLeadTagLocal(leadId: number, tagId: number): void;
  removeLeadTagLocal(leadId: number, tagId: number): void;
  setLeadTemperature(leadId: number, temperatureId: number): void;
  getDefaultLeadCount(): number;
  setDefaultLeadCount(value: number): void;
  getAutoStartCalls(): boolean;
  setAutoStartCalls(value: boolean): void;
  getWhatsappToken(): string;
  setWhatsappToken(value: string): void;
  getWhatsappInstanceId(): string;
  setWhatsappInstanceId(value: string): void;
  getWhatsappAlwaysSendMessage(): boolean;
  setWhatsappAlwaysSendMessage(value: boolean): void;
  listWhatsappTemplates(): WhatsappTemplateRecord[];
  createWhatsappTemplate(title: string, content: string): WhatsappTemplateRecord;
  updateWhatsappTemplate(id: number, title: string, content: string): WhatsappTemplateRecord;
  deleteWhatsappTemplate(id: number): void;
  listExecutionQueue(period: ExecutionPeriod): ExecutionQueueLead[];
  addToExecutionQueue(leadIds: number[]): void;
  removeFromExecutionQueue(period: ExecutionPeriod, leadId: number): void;
  removeFromAllExecutionQueues(leadId: number): void;
  setExecutionExecutions(period: ExecutionPeriod, leadId: number, executions: number): void;
  ensureDailyReset(): void;
  isLeadNotesFullyCached(leadId: number): boolean;
  enqueueIntegrationJob(leadId: number, jobType: IntegrationJobType): void;
  enqueueLeadExecutionUpdate(leadId: number, payloadJson: string): void;
  getIntegrationJobPayload(jobId: number): string | null;
  updateIntegrationJobPayload(jobId: number, payloadJson: string): void;
  listIntegrationQueue(): IntegrationQueueJob[];
  getNextEligibleIntegrationJob(): IntegrationQueueJob | null;
  dequeueIntegrationJob(jobId: number): void;
  requeueIntegrationJob(jobId: number): void;
  close(): void;
}

export function createCrmDataStore(databaseFilePath: string): CrmDataStore {
  mkdirSync(dirname(databaseFilePath), { recursive: true });

  const db = new DatabaseSync(databaseFilePath);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA busy_timeout = 5000");
  db.exec(`
    CREATE TABLE IF NOT EXISTS pipelines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_id TEXT NOT NULL,
      title TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS stages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_id TEXT NOT NULL,
      title TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0,
      pipeline_id INTEGER NOT NULL REFERENCES pipelines(id) ON DELETE CASCADE,
      UNIQUE(pipeline_id, title)
    );

    CREATE TABLE IF NOT EXISTS leads_temperatures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE,
      color TEXT,
      external_id TEXT
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_id TEXT NOT NULL UNIQUE,
      company TEXT NOT NULL,
      country TEXT,
      name TEXT NOT NULL,
      number TEXT,
      temperature_id INTEGER REFERENCES leads_temperatures(id),
      stage_id INTEGER NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
      owner_id TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS session_user (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      external_id TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lead_tags (
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (lead_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS filters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      pipeline_id INTEGER REFERENCES pipelines(id) ON DELETE CASCADE,
      color TEXT NOT NULL DEFAULT '${DEFAULT_FILTER_COLOR}',
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS lead_filters (
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      filter_id INTEGER NOT NULL REFERENCES filters(id) ON DELETE CASCADE,
      PRIMARY KEY (lead_id, filter_id)
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      content TEXT,
      created_by_name TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lead_notes_sync (
      lead_id INTEGER PRIMARY KEY REFERENCES leads(id) ON DELETE CASCADE,
      last_synced_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      default_lead_count INTEGER NOT NULL DEFAULT ${DEFAULT_LEAD_COUNT},
      executions_last_reset_date TEXT
    );

    CREATE TABLE IF NOT EXISTS execution_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      period TEXT NOT NULL CHECK (period IN ('MORNING', 'AFTERNOON', 'EVENING')),
      executions INTEGER NOT NULL DEFAULT 0,
      added_at TEXT NOT NULL,
      UNIQUE(lead_id, period)
    );

    CREATE TABLE IF NOT EXISTS whatsapp_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS integration_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE,
      job_type TEXT NOT NULL CHECK (job_type IN ('FETCH_NOTES', 'SYNC_TAGS', 'UPDATE_LEAD_EXECUTION')),
      entity_label TEXT,
      created_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      payload TEXT
    );
  `);

  db.exec(`INSERT OR IGNORE INTO app_settings (id, default_lead_count) VALUES (1, ${DEFAULT_LEAD_COUNT})`);

  const leadsColumns = db.prepare("PRAGMA table_info(leads)").all() as { name: string }[];
  if (!leadsColumns.some((column) => column.name === "owner_id")) {
    db.exec("ALTER TABLE leads ADD COLUMN owner_id TEXT");
  }
  if (!leadsColumns.some((column) => column.name === "created_at")) {
    db.exec("ALTER TABLE leads ADD COLUMN created_at TEXT");
  }
  if (!leadsColumns.some((column) => column.name === "updated_at")) {
    db.exec("ALTER TABLE leads ADD COLUMN updated_at TEXT");
  }
  if (leadsColumns.some((column) => column.name === "executions")) {
    db.exec("ALTER TABLE leads DROP COLUMN executions");
  }

  const appSettingsColumns = db.prepare("PRAGMA table_info(app_settings)").all() as { name: string }[];
  if (!appSettingsColumns.some((column) => column.name === "executions_last_reset_date")) {
    db.exec("ALTER TABLE app_settings ADD COLUMN executions_last_reset_date TEXT");
  }
  if (!appSettingsColumns.some((column) => column.name === "tags_last_synced_at")) {
    db.exec("ALTER TABLE app_settings ADD COLUMN tags_last_synced_at TEXT");
  }
  if (!appSettingsColumns.some((column) => column.name === "auto_start_calls")) {
    db.exec("ALTER TABLE app_settings ADD COLUMN auto_start_calls INTEGER NOT NULL DEFAULT 0");
  }
  if (!appSettingsColumns.some((column) => column.name === "whatsapp_token")) {
    db.exec("ALTER TABLE app_settings ADD COLUMN whatsapp_token TEXT");
  }
  if (!appSettingsColumns.some((column) => column.name === "whatsapp_instance_id")) {
    db.exec("ALTER TABLE app_settings ADD COLUMN whatsapp_instance_id TEXT");
  }
  if (!appSettingsColumns.some((column) => column.name === "whatsapp_always_send_message")) {
    db.exec("ALTER TABLE app_settings ADD COLUMN whatsapp_always_send_message INTEGER NOT NULL DEFAULT 1");
  }

  const executionQueueColumns = db.prepare("PRAGMA table_info(execution_queue)").all() as { name: string }[];
  if (executionQueueColumns.some((column) => column.name === "executed")) {
    db.exec("ALTER TABLE execution_queue DROP COLUMN executed");
  }
  if (!executionQueueColumns.some((column) => column.name === "executions")) {
    db.exec("ALTER TABLE execution_queue ADD COLUMN executions INTEGER NOT NULL DEFAULT 0");
  }

  const stagesColumns = db.prepare("PRAGMA table_info(stages)").all() as { name: string }[];
  if (!stagesColumns.some((column) => column.name === "order_index")) {
    db.exec("ALTER TABLE stages ADD COLUMN order_index INTEGER NOT NULL DEFAULT 0");
  }
  const filtersColumns = db.prepare("PRAGMA table_info(filters)").all() as { name: string }[];
  if (!filtersColumns.some((column) => column.name === "pipeline_id")) {
    db.exec("ALTER TABLE filters ADD COLUMN pipeline_id INTEGER REFERENCES pipelines(id) ON DELETE CASCADE");
  }
  if (!filtersColumns.some((column) => column.name === "color")) {
    db.exec(`ALTER TABLE filters ADD COLUMN color TEXT NOT NULL DEFAULT '${DEFAULT_FILTER_COLOR}'`);
  }
  if (!filtersColumns.some((column) => column.name === "active")) {
    db.exec("ALTER TABLE filters ADD COLUMN active INTEGER NOT NULL DEFAULT 1");
  }

  const tagsColumns = db.prepare("PRAGMA table_info(tags)").all() as { name: string }[];
  if (!tagsColumns.some((column) => column.name === "color")) {
    db.exec("ALTER TABLE tags ADD COLUMN color TEXT");
  }
  if (!tagsColumns.some((column) => column.name === "external_id")) {
    db.exec("ALTER TABLE tags ADD COLUMN external_id TEXT");
  }
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_tags_external_id ON tags(external_id) WHERE external_id IS NOT NULL");

  const leadTagsForeignKeys = db.prepare("PRAGMA foreign_key_list(lead_tags)").all() as {
    from: string;
    on_delete: string;
  }[];
  const tagIdHasCascade = leadTagsForeignKeys.some(
    (foreignKey) => foreignKey.from === "tag_id" && foreignKey.on_delete === "CASCADE",
  );
  if (!tagIdHasCascade) {
    db.exec("PRAGMA foreign_keys = OFF");
    db.exec(`
      CREATE TABLE lead_tags_new (
        lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
        tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (lead_id, tag_id)
      )
    `);
    db.exec("INSERT INTO lead_tags_new SELECT * FROM lead_tags");
    db.exec("DROP TABLE lead_tags");
    db.exec("ALTER TABLE lead_tags_new RENAME TO lead_tags");
    db.exec("PRAGMA foreign_keys = ON");
  }

  const integrationJobsColumns = db.prepare("PRAGMA table_info(integration_jobs)").all() as { name: string }[];
  if (!integrationJobsColumns.some((column) => column.name === "attempts")) {
    db.exec("ALTER TABLE integration_jobs ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0");
  }

  if (!integrationJobsColumns.some((column) => column.name === "entity_label")) {
    db.exec("PRAGMA foreign_keys = OFF");
    db.exec(`
      CREATE TABLE integration_jobs_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE,
        job_type TEXT NOT NULL CHECK (job_type IN ('FETCH_NOTES', 'SYNC_TAGS')),
        entity_label TEXT,
        created_at TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        UNIQUE(lead_id, job_type)
      )
    `);
    db.exec(
      "INSERT INTO integration_jobs_new (id, lead_id, job_type, created_at, attempts) SELECT id, lead_id, job_type, created_at, attempts FROM integration_jobs",
    );
    db.exec("DROP TABLE integration_jobs");
    db.exec("ALTER TABLE integration_jobs_new RENAME TO integration_jobs");
    db.exec("PRAGMA foreign_keys = ON");
  }

  const integrationJobsColumnsV2 = db.prepare("PRAGMA table_info(integration_jobs)").all() as {
    name: string;
  }[];
  if (!integrationJobsColumnsV2.some((column) => column.name === "payload")) {
    db.exec("PRAGMA foreign_keys = OFF");
    db.exec(`
      CREATE TABLE integration_jobs_v2 (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE,
        job_type TEXT NOT NULL CHECK (job_type IN ('FETCH_NOTES', 'SYNC_TAGS', 'UPDATE_LEAD_EXECUTION')),
        entity_label TEXT,
        created_at TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        payload TEXT
      )
    `);
    db.exec(
      "INSERT INTO integration_jobs_v2 (id, lead_id, job_type, entity_label, created_at, attempts) SELECT id, lead_id, job_type, entity_label, created_at, attempts FROM integration_jobs",
    );
    db.exec("DROP TABLE integration_jobs");
    db.exec("ALTER TABLE integration_jobs_v2 RENAME TO integration_jobs");
    db.exec("PRAGMA foreign_keys = ON");
  }

  db.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_integration_jobs_global_unique ON integration_jobs(job_type) WHERE lead_id IS NULL",
  );
  db.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_integration_jobs_lead_type_unique ON integration_jobs(lead_id, job_type) WHERE job_type != 'UPDATE_LEAD_EXECUTION'",
  );

  const leadExecutionsStmt = db.prepare(
    "SELECT period, executions FROM execution_queue WHERE lead_id = ?",
  );

  function getLeadExecutionsByPeriod(leadId: number): LeadExecutionsByPeriod {
    const rows = leadExecutionsStmt.all(leadId) as { period: ExecutionPeriod; executions: number }[];
    const byPeriod: LeadExecutionsByPeriod = { MORNING: 0, AFTERNOON: 0, EVENING: 0 };
    for (const row of rows) {
      byPeriod[row.period] = row.executions;
    }
    return byPeriod;
  }

  const inExecutionQueueStmt = db.prepare("SELECT 1 FROM execution_queue WHERE lead_id = ? LIMIT 1");

  function isInExecutionQueue(leadId: number): boolean {
    return inExecutionQueueStmt.get(leadId) !== undefined;
  }

  const notesFullyCachedStmt = db.prepare(
    `SELECT 1 FROM lead_notes_sync
     WHERE lead_id = ? AND substr(last_synced_at, 1, 10) = ?
       AND NOT EXISTS (SELECT 1 FROM notes WHERE notes.lead_id = lead_notes_sync.lead_id AND notes.content IS NULL)`,
  );

  function isLeadNotesFullyCached(leadId: number): boolean {
    const today = new Date().toISOString().slice(0, 10);
    return notesFullyCachedStmt.get(leadId, today) !== undefined;
  }

  const FAST_REQUEUE_ATTEMPT_LIMIT = 10;
  const REQUEUE_BACKOFF_STEP_MS = 5000;
  const REQUEUE_BACKOFF_MAX_MS = 5 * 60 * 1000;

  const enqueueIntegrationJobStmt = db.prepare(
    "INSERT OR IGNORE INTO integration_jobs (lead_id, job_type, created_at) VALUES (?, ?, ?)",
  );

  function enqueueIntegrationJob(leadId: number, jobType: IntegrationJobType): void {
    enqueueIntegrationJobStmt.run(leadId, jobType, new Date().toISOString());
  }

  const INTEGRATION_JOB_SELECT = `SELECT integration_jobs.id as id, integration_jobs.lead_id as lead_id, integration_jobs.job_type as job_type,
             integration_jobs.attempts as attempts, integration_jobs.entity_label as entity_label,
             leads.external_id as lead_external_id, leads.company as company, leads.name as name
           FROM integration_jobs
           LEFT JOIN leads ON leads.id = integration_jobs.lead_id`;

  interface IntegrationJobRow {
    id: number;
    lead_id: number | null;
    job_type: IntegrationJobType;
    attempts: number;
    entity_label: string | null;
    lead_external_id: string | null;
    company: string | null;
    name: string | null;
  }

  function mapIntegrationJobRow(row: IntegrationJobRow): IntegrationQueueJob {
    return {
      id: row.id,
      leadId: row.lead_id,
      leadExternalId: row.lead_external_id,
      company: row.company ?? row.entity_label ?? "",
      name: row.name,
      jobType: row.job_type,
      attempts: row.attempts,
    };
  }

  function findOrCreateByTitle(table: "leads_temperatures", title: string): number {
    const existing = db.prepare(`SELECT id FROM ${table} WHERE title = ?`).get(title) as
      | { id: number }
      | undefined;
    if (existing) {
      return existing.id;
    }
    const result = db.prepare(`INSERT INTO ${table} (title) VALUES (?)`).run(title);
    return Number(result.lastInsertRowid);
  }

  return {
    syncPipelines(discovered) {
      const idByTitle = new Map<string, number>();
      let created = 0;
      let updated = 0;

      for (const pipeline of discovered) {
        const existing = db.prepare("SELECT id, external_id FROM pipelines WHERE title = ?").get(pipeline.title) as
          | { id: number; external_id: string }
          | undefined;
        if (existing) {
          idByTitle.set(pipeline.title, existing.id);
          if (existing.external_id !== pipeline.externalId) {
            db.prepare("UPDATE pipelines SET external_id = ? WHERE id = ?").run(pipeline.externalId, existing.id);
            updated += 1;
          }
        } else {
          const result = db
            .prepare("INSERT INTO pipelines (external_id, title) VALUES (?, ?)")
            .run(pipeline.externalId, pipeline.title);
          idByTitle.set(pipeline.title, Number(result.lastInsertRowid));
          created += 1;
        }
      }

      const discoveredTitles = discovered.map((pipeline) => pipeline.title);
      const placeholders = discoveredTitles.map(() => "?").join(", ") || "''";
      const deleteResult = db
        .prepare(`DELETE FROM pipelines WHERE title NOT IN (${placeholders})`)
        .run(...discoveredTitles);

      return { idByTitle, counts: { created, updated, removed: Number(deleteResult.changes) } };
    },

    syncStages(pipelineId, discovered) {
      const idByTitle = new Map<string, number>();
      let created = 0;
      let updated = 0;

      for (const stage of discovered) {
        const existing = db
          .prepare("SELECT id, external_id, order_index FROM stages WHERE pipeline_id = ? AND title = ?")
          .get(pipelineId, stage.title) as { id: number; external_id: string; order_index: number } | undefined;
        if (existing) {
          idByTitle.set(stage.title, existing.id);
          if (existing.external_id !== stage.externalId || existing.order_index !== stage.order) {
            db.prepare("UPDATE stages SET external_id = ?, order_index = ? WHERE id = ?").run(
              stage.externalId,
              stage.order,
              existing.id,
            );
            updated += 1;
          }
        } else {
          const result = db
            .prepare("INSERT INTO stages (external_id, title, order_index, pipeline_id) VALUES (?, ?, ?, ?)")
            .run(stage.externalId, stage.title, stage.order, pipelineId);
          idByTitle.set(stage.title, Number(result.lastInsertRowid));
          created += 1;
        }
      }

      const discoveredTitles = discovered.map((stage) => stage.title);
      const placeholders = discoveredTitles.map(() => "?").join(", ") || "''";
      const deleteResult = db
        .prepare(`DELETE FROM stages WHERE pipeline_id = ? AND title NOT IN (${placeholders})`)
        .run(pipelineId, ...discoveredTitles);

      return { idByTitle, counts: { created, updated, removed: Number(deleteResult.changes) } };
    },

    syncFilters(discovered) {
      const idByExternalId = new Map<string, number>();
      let created = 0;
      let updated = 0;

      for (const filter of discovered) {
        const existing = db.prepare("SELECT id, name, owner_id FROM filters WHERE external_id = ?").get(
          filter.externalId,
        ) as { id: number; name: string; owner_id: string } | undefined;
        if (existing) {
          idByExternalId.set(filter.externalId, existing.id);
          if (existing.name !== filter.name || existing.owner_id !== filter.ownerId) {
            db.prepare("UPDATE filters SET name = ?, owner_id = ? WHERE id = ?").run(
              filter.name,
              filter.ownerId,
              existing.id,
            );
            updated += 1;
          }
        } else {
          const result = db
            .prepare("INSERT INTO filters (external_id, name, owner_id) VALUES (?, ?, ?)")
            .run(filter.externalId, filter.name, filter.ownerId);
          idByExternalId.set(filter.externalId, Number(result.lastInsertRowid));
          created += 1;
        }
      }

      const discoveredIds = discovered.map((filter) => filter.externalId);
      const placeholders = discoveredIds.map(() => "?").join(", ") || "''";
      const deleteResult = db
        .prepare(`DELETE FROM filters WHERE external_id NOT IN (${placeholders})`)
        .run(...discoveredIds);

      return { idByExternalId, counts: { created, updated, removed: Number(deleteResult.changes) } };
    },

    upsertTemperature(title) {
      return findOrCreateByTitle("leads_temperatures", title);
    },

    upsertTag(title, color) {
      const existing = db.prepare("SELECT id, color FROM tags WHERE title = ?").get(title) as
        | { id: number; color: string | null }
        | undefined;
      if (existing) {
        if (existing.color !== color) {
          db.prepare("UPDATE tags SET color = ? WHERE id = ?").run(color, existing.id);
        }
        return existing.id;
      }
      const result = db.prepare("INSERT INTO tags (title, color) VALUES (?, ?)").run(title, color);
      return Number(result.lastInsertRowid);
    },

    syncTags(discovered) {
      let created = 0;
      let updated = 0;

      for (const tag of discovered) {
        const existing = db
          .prepare("SELECT id, title, color, external_id FROM tags WHERE external_id = ? OR (external_id IS NULL AND title = ?)")
          .get(tag.externalId, tag.title) as
          | { id: number; title: string; color: string | null; external_id: string | null }
          | undefined;

        if (existing) {
          if (existing.title !== tag.title || existing.color !== tag.color || existing.external_id !== tag.externalId) {
            db.prepare("UPDATE tags SET title = ?, color = ?, external_id = ? WHERE id = ?").run(
              tag.title,
              tag.color,
              tag.externalId,
              existing.id,
            );
            updated += 1;
          }
        } else {
          db.prepare("INSERT INTO tags (title, color, external_id) VALUES (?, ?, ?)").run(
            tag.title,
            tag.color,
            tag.externalId,
          );
          created += 1;
        }
      }

      const discoveredIds = discovered.map((tag) => tag.externalId);
      const placeholders = discoveredIds.map(() => "?").join(", ") || "''";
      const deleteResult = db
        .prepare(`DELETE FROM tags WHERE external_id IS NOT NULL AND external_id NOT IN (${placeholders})`)
        .run(...discoveredIds);

      return { created, updated, removed: Number(deleteResult.changes) };
    },

    isTagsSyncedToday() {
      const row = db.prepare("SELECT tags_last_synced_at FROM app_settings WHERE id = 1").get() as
        | { tags_last_synced_at: string | null }
        | undefined;
      const today = new Date().toISOString().slice(0, 10);
      return row?.tags_last_synced_at?.slice(0, 10) === today;
    },

    markTagsSyncedToday() {
      db.prepare("UPDATE app_settings SET tags_last_synced_at = ? WHERE id = 1").run(new Date().toISOString());
    },

    getPipelineExternalId(title) {
      const row = db.prepare("SELECT external_id FROM pipelines WHERE title = ?").get(title) as
        | { external_id: string }
        | undefined;
      return row?.external_id ?? null;
    },

    getStageExternalIdByTitle(title) {
      const row = db.prepare("SELECT external_id FROM stages WHERE title = ?").get(title) as
        | { external_id: string }
        | undefined;
      return row?.external_id ?? null;
    },

    getStageIdByTitle(title) {
      const row = db.prepare("SELECT id FROM stages WHERE title = ?").get(title) as { id: number } | undefined;
      return row?.id ?? null;
    },

    getSessionUserExternalId() {
      const row = db.prepare("SELECT external_id FROM session_user WHERE id = 1").get() as
        | { external_id: string }
        | undefined;
      return row?.external_id ?? null;
    },

    setSessionUser(user) {
      db.prepare(
        `INSERT INTO session_user (id, external_id, name, email)
         VALUES (1, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET external_id = excluded.external_id, name = excluded.name, email = excluded.email`,
      ).run(user.externalId, user.name, user.email);
    },

    upsertLead(lead) {
      const existing = db
        .prepare(
          "SELECT company, country, name, number, temperature_id, stage_id, owner_id, created_at, updated_at FROM leads WHERE external_id = ?",
        )
        .get(lead.externalId) as
        | {
            company: string;
            country: string | null;
            name: string;
            number: string | null;
            temperature_id: number | null;
            stage_id: number;
            owner_id: string | null;
            created_at: string | null;
            updated_at: string | null;
          }
        | undefined;

      if (!existing) {
        db.prepare(
          `INSERT INTO leads (external_id, company, country, name, number, temperature_id, stage_id, owner_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          lead.externalId,
          lead.company,
          lead.country,
          lead.name,
          lead.number,
          lead.temperatureId,
          lead.stageId,
          lead.ownerId,
          lead.createdAt,
          lead.updatedAt,
        );
        return "created";
      }

      const changed =
        existing.company !== lead.company ||
        existing.country !== lead.country ||
        existing.name !== lead.name ||
        existing.number !== lead.number ||
        existing.temperature_id !== lead.temperatureId ||
        existing.stage_id !== lead.stageId ||
        existing.owner_id !== lead.ownerId ||
        existing.created_at !== lead.createdAt ||
        existing.updated_at !== lead.updatedAt;

      if (!changed) {
        return "unchanged";
      }

      db.prepare(
        `UPDATE leads SET company = ?, country = ?, name = ?, number = ?, temperature_id = ?, stage_id = ?, owner_id = ?, created_at = ?, updated_at = ?
         WHERE external_id = ?`,
      ).run(
        lead.company,
        lead.country,
        lead.name,
        lead.number,
        lead.temperatureId,
        lead.stageId,
        lead.ownerId,
        lead.createdAt,
        lead.updatedAt,
        lead.externalId,
      );
      return "updated";
    },

    setLeadStage(leadId, stageId) {
      db.prepare("UPDATE leads SET stage_id = ? WHERE id = ?").run(stageId, leadId);
    },

    setLeadTags(leadExternalId, tagIds) {
      const lead = db.prepare("SELECT id FROM leads WHERE external_id = ?").get(leadExternalId) as
        | { id: number }
        | undefined;
      if (!lead) {
        return;
      }

      db.prepare("DELETE FROM lead_tags WHERE lead_id = ?").run(lead.id);
      for (const tagId of tagIds) {
        db.prepare("INSERT OR IGNORE INTO lead_tags (lead_id, tag_id) VALUES (?, ?)").run(lead.id, tagId);
      }
    },

    setFilterLeads(filterId, pipelineId, leadExternalIds) {
      db.prepare("UPDATE filters SET pipeline_id = ? WHERE id = ?").run(pipelineId, filterId);

      db.prepare("DELETE FROM lead_filters WHERE filter_id = ?").run(filterId);
      for (const externalId of leadExternalIds) {
        const lead = db.prepare("SELECT id FROM leads WHERE external_id = ?").get(externalId) as
          | { id: number }
          | undefined;
        if (!lead) {
          continue;
        }
        db.prepare("INSERT OR IGNORE INTO lead_filters (lead_id, filter_id) VALUES (?, ?)").run(lead.id, filterId);
      }
    },

    deleteStaleLeads(inScopeStageIds, seenExternalIds) {
      if (inScopeStageIds.length === 0) {
        return 0;
      }

      const stagePlaceholders = inScopeStageIds.map(() => "?").join(", ");
      const rows = db
        .prepare(`SELECT id, external_id FROM leads WHERE stage_id IN (${stagePlaceholders})`)
        .all(...inScopeStageIds) as { id: number; external_id: string }[];

      const staleIds = rows.filter((row) => !seenExternalIds.has(row.external_id)).map((row) => row.id);
      if (staleIds.length === 0) {
        return 0;
      }

      const idPlaceholders = staleIds.map(() => "?").join(", ");
      db.prepare(`DELETE FROM leads WHERE id IN (${idPlaceholders})`).run(...staleIds);
      return staleIds.length;
    },

    getHomeData() {
      const user = db.prepare("SELECT name FROM session_user WHERE id = 1").get() as
        | { name: string }
        | undefined;

      const filterRows = db
        .prepare(
          `SELECT filters.id as id, filters.name as name, filters.pipeline_id as pipeline_id, filters.color as color, pipelines.title as pipeline_title
           FROM filters
           LEFT JOIN pipelines ON pipelines.id = filters.pipeline_id
           WHERE filters.active = 1
           ORDER BY filters.name`,
        )
        .all() as { id: number; name: string; pipeline_id: number | null; color: string; pipeline_title: string | null }[];

      const stagesByPipelineStmt = db.prepare(
        `SELECT stages.id as id, stages.title as title,
           (SELECT COUNT(*) FROM lead_filters
            JOIN leads ON leads.id = lead_filters.lead_id
            WHERE lead_filters.filter_id = ? AND leads.stage_id = stages.id) as lead_count
         FROM stages
         WHERE stages.pipeline_id = ?
         ORDER BY stages.order_index ASC`,
      );

      const filters: HomeFilterSummary[] = filterRows.map((filter) => ({
        id: filter.id,
        name: filter.name,
        pipelineTitle: filter.pipeline_title,
        color: filter.color,
        stages:
          filter.pipeline_id === null
            ? []
            : (stagesByPipelineStmt.all(filter.id, filter.pipeline_id) as {
                id: number;
                title: string;
                lead_count: number;
              }[]).map((stage) => ({ id: stage.id, title: stage.title, leadCount: stage.lead_count })),
      }));

      return { userName: user?.name ?? null, filters };
    },

    listFilterSettings() {
      const rows = db
        .prepare("SELECT id, name, color, active FROM filters ORDER BY name")
        .all() as { id: number; name: string; color: string; active: number }[];

      return rows.map((row) => ({ id: row.id, name: row.name, color: row.color, active: row.active === 1 }));
    },

    setFilterSettings(filterId, patch) {
      db.prepare("UPDATE filters SET color = ?, active = ? WHERE id = ?").run(
        patch.color,
        patch.active ? 1 : 0,
        filterId,
      );
    },

    getStageLeads(stageId, filterId) {
      const leadRows = db
        .prepare(
          `SELECT leads.id as id, leads.external_id as external_id, leads.company as company,
             leads.country as country, leads.name as name, leads.number as number,
             leads.created_at as created_at, leads.updated_at as updated_at, leads_temperatures.title as temperature_title,
             stages.title as stage_title
           FROM leads
           JOIN lead_filters ON lead_filters.lead_id = leads.id
           JOIN stages ON stages.id = leads.stage_id
           LEFT JOIN leads_temperatures ON leads_temperatures.id = leads.temperature_id
           WHERE leads.stage_id = ? AND lead_filters.filter_id = ?
           ORDER BY leads.created_at IS NULL, leads.created_at ASC, leads.name ASC`,
        )
        .all(stageId, filterId) as {
        id: number;
        external_id: string;
        company: string;
        country: string | null;
        name: string;
        number: string | null;
        created_at: string | null;
        updated_at: string | null;
        temperature_title: string | null;
        stage_title: string;
      }[];

      const tagsStmt = db.prepare(
        `SELECT tags.id as id, tags.title as title, tags.color as color
         FROM lead_tags
         JOIN tags ON tags.id = lead_tags.tag_id
         WHERE lead_tags.lead_id = ?
         ORDER BY tags.title`,
      );

      const filtersStmt = db.prepare(
        `SELECT filters.id as id, filters.name as name, filters.color as color
         FROM lead_filters
         JOIN filters ON filters.id = lead_filters.filter_id
         WHERE lead_filters.lead_id = ?
         ORDER BY filters.name`,
      );

      return leadRows.map((row) => ({
        id: row.id,
        externalId: row.external_id,
        company: row.company,
        country: row.country,
        name: row.name,
        number: row.number,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        executions: getLeadExecutionsByPeriod(row.id),
        inExecutionQueue: isInExecutionQueue(row.id),
        temperatureTitle: row.temperature_title,
        stageTitle: row.stage_title,
        tags: tagsStmt.all(row.id) as unknown as StageLeadTag[],
        filters: filtersStmt.all(row.id) as unknown as StageLeadFilter[],
      }));
    },

    getLeadById(leadId) {
      const row = db
        .prepare(
          `SELECT leads.id as id, leads.external_id as external_id, leads.company as company,
             leads.country as country, leads.name as name, leads.number as number,
             leads.created_at as created_at, leads.updated_at as updated_at, leads_temperatures.title as temperature_title,
             stages.title as stage_title
           FROM leads
           JOIN stages ON stages.id = leads.stage_id
           LEFT JOIN leads_temperatures ON leads_temperatures.id = leads.temperature_id
           WHERE leads.id = ?`,
        )
        .get(leadId) as
        | {
            id: number;
            external_id: string;
            company: string;
            country: string | null;
            name: string;
            number: string | null;
            created_at: string | null;
            updated_at: string | null;
            temperature_title: string | null;
            stage_title: string;
          }
        | undefined;

      if (!row) {
        return null;
      }

      const tags = db
        .prepare(
          `SELECT tags.id as id, tags.title as title, tags.color as color
           FROM lead_tags
           JOIN tags ON tags.id = lead_tags.tag_id
           WHERE lead_tags.lead_id = ?
           ORDER BY tags.title`,
        )
        .all(row.id) as unknown as StageLeadTag[];

      const filters = db
        .prepare(
          `SELECT filters.id as id, filters.name as name, filters.color as color
           FROM lead_filters
           JOIN filters ON filters.id = lead_filters.filter_id
           WHERE lead_filters.lead_id = ?
           ORDER BY filters.name`,
        )
        .all(row.id) as unknown as StageLeadFilter[];

      return {
        id: row.id,
        externalId: row.external_id,
        company: row.company,
        country: row.country,
        name: row.name,
        number: row.number,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        executions: getLeadExecutionsByPeriod(row.id),
        inExecutionQueue: isInExecutionQueue(row.id),
        temperatureTitle: row.temperature_title,
        stageTitle: row.stage_title,
        tags,
        filters,
      };
    },

    searchLeads(query) {
      const trimmed = query.trim();
      if (trimmed === "") {
        return [];
      }

      const likeQuery = `%${trimmed}%`;
      return db
        .prepare(
          `SELECT id, name, company FROM leads
           WHERE name LIKE ? COLLATE NOCASE OR company LIKE ? COLLATE NOCASE
           ORDER BY company ASC, name ASC
           LIMIT 20`,
        )
        .all(likeQuery, likeQuery) as unknown as LeadSearchResult[];
    },

    getLeadNotesLastSyncedAt(leadId) {
      const row = db.prepare("SELECT last_synced_at FROM lead_notes_sync WHERE lead_id = ?").get(leadId) as
        | { last_synced_at: string }
        | undefined;
      return row?.last_synced_at ?? null;
    },

    listLeadNotes(leadId) {
      const rows = db
        .prepare(
          `SELECT id, title, created_by_name, created_at, updated_at
           FROM notes WHERE lead_id = ? ORDER BY created_at DESC`,
        )
        .all(leadId) as {
        id: string;
        title: string;
        created_by_name: string | null;
        created_at: string;
        updated_at: string;
      }[];

      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        createdByName: row.created_by_name,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    },

    getNoteDetail(noteId) {
      const row = db.prepare("SELECT id, title, content, created_by_name, created_at, updated_at FROM notes WHERE id = ?").get(
        noteId,
      ) as
        | {
            id: string;
            title: string;
            content: string | null;
            created_by_name: string | null;
            created_at: string;
            updated_at: string;
          }
        | undefined;

      if (!row?.content) {
        return null;
      }

      return {
        id: row.id,
        title: row.title,
        content: JSON.parse(row.content) as unknown,
        createdByName: row.created_by_name,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    },

    replaceLeadNotesCache(leadId, notes) {
      const existingIds = db.prepare("SELECT id FROM notes WHERE lead_id = ?").all(leadId) as { id: string }[];
      const fetchedIds = new Set(notes.map((note) => note.id));
      const staleIds = existingIds.map((row) => row.id).filter((id) => !fetchedIds.has(id));
      if (staleIds.length > 0) {
        const placeholders = staleIds.map(() => "?").join(", ");
        db.prepare(`DELETE FROM notes WHERE id IN (${placeholders})`).run(...staleIds);
      }
      for (const note of notes) {
        db.prepare(
          `INSERT INTO notes (id, lead_id, title, content, created_by_name, created_at, updated_at)
           VALUES (?, ?, ?, NULL, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             title = excluded.title,
             created_by_name = excluded.created_by_name,
             updated_at = excluded.updated_at`,
        ).run(note.id, leadId, note.title, note.createdByName, note.createdAt, note.updatedAt);
      }
      db.prepare(
        `INSERT INTO lead_notes_sync (lead_id, last_synced_at)
         VALUES (?, ?)
         ON CONFLICT(lead_id) DO UPDATE SET last_synced_at = excluded.last_synced_at`,
      ).run(leadId, new Date().toISOString());
    },

    upsertNoteDetail(leadId, note) {
      db.prepare(
        `INSERT INTO notes (id, lead_id, title, content, created_by_name, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           content = excluded.content,
           created_by_name = excluded.created_by_name,
           updated_at = excluded.updated_at`,
      ).run(
        note.id,
        leadId,
        note.title,
        JSON.stringify(note.content),
        note.createdByName,
        note.createdAt,
        note.updatedAt,
      );
    },

    listAllTags() {
      return db
        .prepare("SELECT id, title, color FROM tags ORDER BY title COLLATE NOCASE ASC")
        .all() as unknown as StageLeadTag[];
    },

    getTagExternalId(tagId) {
      const row = db.prepare("SELECT external_id FROM tags WHERE id = ?").get(tagId) as
        | { external_id: string | null }
        | undefined;
      return row?.external_id ?? null;
    },

    getLeadTags(leadId) {
      return db
        .prepare(
          `SELECT tags.id as id, tags.title as title, tags.color as color
           FROM lead_tags
           JOIN tags ON tags.id = lead_tags.tag_id
           WHERE lead_tags.lead_id = ?
           ORDER BY tags.title COLLATE NOCASE ASC`,
        )
        .all(leadId) as unknown as StageLeadTag[];
    },

    addLeadTagLocal(leadId, tagId) {
      db.prepare("INSERT OR IGNORE INTO lead_tags (lead_id, tag_id) VALUES (?, ?)").run(leadId, tagId);
    },

    removeLeadTagLocal(leadId, tagId) {
      db.prepare("DELETE FROM lead_tags WHERE lead_id = ? AND tag_id = ?").run(leadId, tagId);
    },

    setLeadTemperature(leadId, temperatureId) {
      db.prepare("UPDATE leads SET temperature_id = ? WHERE id = ?").run(temperatureId, leadId);
    },

    getDefaultLeadCount() {
      const row = db.prepare("SELECT default_lead_count FROM app_settings WHERE id = 1").get() as
        | { default_lead_count: number }
        | undefined;
      return row?.default_lead_count ?? DEFAULT_LEAD_COUNT;
    },

    setDefaultLeadCount(value) {
      db.prepare("UPDATE app_settings SET default_lead_count = ? WHERE id = 1").run(value);
    },

    getAutoStartCalls() {
      const row = db.prepare("SELECT auto_start_calls FROM app_settings WHERE id = 1").get() as
        | { auto_start_calls: number }
        | undefined;
      return Boolean(row?.auto_start_calls ?? 0);
    },

    setAutoStartCalls(value) {
      db.prepare("UPDATE app_settings SET auto_start_calls = ? WHERE id = 1").run(value ? 1 : 0);
    },

    getWhatsappToken() {
      const row = db.prepare("SELECT whatsapp_token FROM app_settings WHERE id = 1").get() as
        | { whatsapp_token: string | null }
        | undefined;
      return row?.whatsapp_token ?? "";
    },

    setWhatsappToken(value) {
      db.prepare("UPDATE app_settings SET whatsapp_token = ? WHERE id = 1").run(value);
    },

    getWhatsappInstanceId() {
      const row = db.prepare("SELECT whatsapp_instance_id FROM app_settings WHERE id = 1").get() as
        | { whatsapp_instance_id: string | null }
        | undefined;
      return row?.whatsapp_instance_id ?? "";
    },

    setWhatsappInstanceId(value) {
      db.prepare("UPDATE app_settings SET whatsapp_instance_id = ? WHERE id = 1").run(value);
    },

    getWhatsappAlwaysSendMessage() {
      const row = db.prepare("SELECT whatsapp_always_send_message FROM app_settings WHERE id = 1").get() as
        | { whatsapp_always_send_message: number }
        | undefined;
      return Boolean(row?.whatsapp_always_send_message ?? 1);
    },

    setWhatsappAlwaysSendMessage(value) {
      db.prepare("UPDATE app_settings SET whatsapp_always_send_message = ? WHERE id = 1").run(value ? 1 : 0);
    },

    listWhatsappTemplates() {
      const rows = db
        .prepare(
          "SELECT id, title, content, created_at as createdAt FROM whatsapp_templates ORDER BY created_at ASC",
        )
        .all() as unknown as WhatsappTemplateRecord[];
      return rows;
    },

    createWhatsappTemplate(title, content) {
      const createdAt = new Date().toISOString();
      const result = db
        .prepare("INSERT INTO whatsapp_templates (title, content, created_at) VALUES (?, ?, ?)")
        .run(title, content, createdAt);
      return { id: Number(result.lastInsertRowid), title, content, createdAt };
    },

    updateWhatsappTemplate(id, title, content) {
      db.prepare("UPDATE whatsapp_templates SET title = ?, content = ? WHERE id = ?").run(title, content, id);
      const row = db
        .prepare("SELECT id, title, content, created_at as createdAt FROM whatsapp_templates WHERE id = ?")
        .get(id) as unknown as WhatsappTemplateRecord;
      return row;
    },

    deleteWhatsappTemplate(id) {
      db.prepare("DELETE FROM whatsapp_templates WHERE id = ?").run(id);
    },

    listExecutionQueue(period) {
      const rows = db
        .prepare(
          `SELECT leads.id as id, leads.company as company, leads.name as name, execution_queue.executions as executions
           FROM execution_queue
           JOIN leads ON leads.id = execution_queue.lead_id
           WHERE execution_queue.period = ?
           ORDER BY execution_queue.added_at ASC`,
        )
        .all(period) as { id: number; company: string; name: string; executions: number }[];

      return rows.map((row) => ({ id: row.id, company: row.company, name: row.name, executions: row.executions }));
    },

    addToExecutionQueue(leadIds) {
      const now = new Date().toISOString();
      const insert = db.prepare(
        "INSERT OR IGNORE INTO execution_queue (lead_id, period, added_at) VALUES (?, ?, ?)",
      );
      for (const leadId of leadIds) {
        for (const period of EXECUTION_PERIODS) {
          insert.run(leadId, period, now);
        }
      }

      for (const leadId of leadIds) {
        if (!isLeadNotesFullyCached(leadId)) {
          enqueueIntegrationJob(leadId, "FETCH_NOTES");
        }
      }
    },

    removeFromExecutionQueue(period, leadId) {
      db.prepare("DELETE FROM execution_queue WHERE period = ? AND lead_id = ?").run(period, leadId);
    },

    removeFromAllExecutionQueues(leadId) {
      db.prepare("DELETE FROM execution_queue WHERE lead_id = ?").run(leadId);
    },

    setExecutionExecutions(period, leadId, executions) {
      db.prepare("UPDATE execution_queue SET executions = ? WHERE period = ? AND lead_id = ?").run(
        executions,
        period,
        leadId,
      );
    },

    ensureDailyReset() {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      const row = db.prepare("SELECT executions_last_reset_date FROM app_settings WHERE id = 1").get() as
        | { executions_last_reset_date: string | null }
        | undefined;

      if (row?.executions_last_reset_date === today) {
        return;
      }

      db.exec("DELETE FROM execution_queue");
      db.prepare("UPDATE app_settings SET executions_last_reset_date = ? WHERE id = 1").run(today);
    },

    isLeadNotesFullyCached,
    enqueueIntegrationJob,

    enqueueGlobalIntegrationJob(jobType, entityLabel) {
      db.prepare(
        "INSERT OR IGNORE INTO integration_jobs (lead_id, job_type, entity_label, created_at) VALUES (NULL, ?, ?, ?)",
      ).run(jobType, entityLabel, new Date().toISOString());
    },

    enqueueLeadExecutionUpdate(leadId, payloadJson) {
      db.prepare(
        "INSERT INTO integration_jobs (lead_id, job_type, created_at, payload) VALUES (?, 'UPDATE_LEAD_EXECUTION', ?, ?)",
      ).run(leadId, new Date().toISOString(), payloadJson);
    },

    getIntegrationJobPayload(jobId) {
      const row = db.prepare("SELECT payload FROM integration_jobs WHERE id = ?").get(jobId) as
        | { payload: string | null }
        | undefined;
      return row?.payload ?? null;
    },

    updateIntegrationJobPayload(jobId, payloadJson) {
      db.prepare("UPDATE integration_jobs SET payload = ? WHERE id = ?").run(payloadJson, jobId);
    },

    listIntegrationQueue() {
      const rows = db
        .prepare(`${INTEGRATION_JOB_SELECT} ORDER BY integration_jobs.created_at ASC`)
        .all() as unknown as IntegrationJobRow[];
      return rows.map(mapIntegrationJobRow);
    },

    getNextEligibleIntegrationJob() {
      const row = db
        .prepare(
          `${INTEGRATION_JOB_SELECT} WHERE integration_jobs.created_at <= ? ORDER BY integration_jobs.created_at ASC LIMIT 1`,
        )
        .get(new Date().toISOString()) as unknown as IntegrationJobRow | undefined;
      return row ? mapIntegrationJobRow(row) : null;
    },

    dequeueIntegrationJob(jobId) {
      db.prepare("DELETE FROM integration_jobs WHERE id = ?").run(jobId);
    },

    requeueIntegrationJob(jobId) {
      // Applies to every job type (FETCH_NOTES, SYNC_TAGS, UPDATE_LEAD_EXECUTION, ...): a failed job is
      // never dequeued here. It is always sent back to the end of the queue (created_at set to now or
      // later), past FAST_REQUEUE_ATTEMPT_LIMIT attempts with growing backoff, so unfinished work is
      // retried indefinitely instead of being dropped incomplete.
      const row = db.prepare("SELECT attempts FROM integration_jobs WHERE id = ?").get(jobId) as
        | { attempts: number }
        | undefined;
      const nextAttempts = (row?.attempts ?? 0) + 1;
      const backoffMs =
        nextAttempts > FAST_REQUEUE_ATTEMPT_LIMIT
          ? Math.min(REQUEUE_BACKOFF_STEP_MS * nextAttempts, REQUEUE_BACKOFF_MAX_MS)
          : 0;
      const nextCreatedAt = new Date(Date.now() + backoffMs).toISOString();
      db.prepare("UPDATE integration_jobs SET created_at = ?, attempts = ? WHERE id = ?").run(
        nextCreatedAt,
        nextAttempts,
        jobId,
      );
    },

    close() {
      db.close();
    },
  };
}

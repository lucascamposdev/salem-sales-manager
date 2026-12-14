import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");
const dataDirectory = join(projectRoot, "data");
const dbPath = join(dataDirectory, "crm-data.sqlite");
const sessionDbPath = join(dataDirectory, "crm-session.sqlite");
const outputPath = resolve(projectRoot, process.argv[2] ?? "leads-notes-export.pdf");

const API_BASE_URL = "https://mktlab.app/crm/api";
const CRM_LEADS_URL = "https://mktlab.app/crm/leads";
const RETRY_BASE_DELAY_MS = 1500;
const RETRY_MAX_DELAY_MS = 15000;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function retryForever(label, operation) {
  let attempt = 0;
  for (;;) {
    try {
      return await operation();
    } catch (error) {
      attempt += 1;
      console.error(`  [retry] ${label} — tentativa ${attempt} falhou: ${error?.message ?? error}`);
      await delay(Math.min(RETRY_BASE_DELAY_MS * attempt, RETRY_MAX_DELAY_MS));
    }
  }
}

async function requestJson(perform, describeUrl) {
  const response = await perform();
  if (!response.ok()) {
    throw new Error(`HTTP ${response.status()} em ${describeUrl}`);
  }
  return response.json();
}

async function fetchLeadNotes(context, leadExternalId) {
  const url = `${API_BASE_URL}/notes?entityType=LEAD&entityId=${leadExternalId}&page=1&limit=50`;
  const data = await requestJson(() => context.request.get(url), url);
  return data.notes;
}

async function fetchNoteDetail(context, noteId) {
  const url = `${API_BASE_URL}/notes/${noteId}`;
  return requestJson(() => context.request.get(url), url);
}

function isLoginRedirect(url) {
  return new URL(url).pathname.startsWith("/signin");
}

function loadSessionStorageState() {
  const sessionDb = new DatabaseSync(sessionDbPath, { readOnly: true });
  try {
    const row = sessionDb.prepare("SELECT storage_state FROM crm_session WHERE id = 1").get();
    return row?.storage_state ? JSON.parse(row.storage_state) : undefined;
  } finally {
    sessionDb.close();
  }
}

function saveSessionStorageState(storageStateJson) {
  const sessionDb = new DatabaseSync(sessionDbPath);
  try {
    sessionDb.exec("PRAGMA journal_mode = WAL");
    sessionDb.exec("PRAGMA busy_timeout = 5000");
    sessionDb
      .prepare(
        `INSERT INTO crm_session (id, storage_state, updated_at)
         VALUES (1, ?, ?)
         ON CONFLICT(id) DO UPDATE SET storage_state = excluded.storage_state, updated_at = excluded.updated_at`,
      )
      .run(storageStateJson, new Date().toISOString());
  } finally {
    sessionDb.close();
  }
}

async function waitForFreshAccessToken(context, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const cookies = await context.cookies();
    const token = cookies.find((cookie) => cookie.name === "mktlab_accessToken");
    if (token && token.expires * 1000 > Date.now()) {
      return;
    }
    await delay(500);
  }
  throw new Error("Timeout esperando a SPA renovar o token de acesso (mktlab_accessToken).");
}

async function connectToCrm() {
  const storageState = loadSessionStorageState();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext(storageState ? { storageState } : {});
  const page = await context.newPage();
  await page.goto(CRM_LEADS_URL, { waitUntil: "domcontentloaded" });

  if (isLoginRedirect(page.url())) {
    await context.close();
    await browser.close();
    throw new Error(
      "Sessão do CRM expirada ou ausente. Abra o Salem Sales Manager, faça login e deixe sincronizar antes de rodar este script.",
    );
  }

  await waitForFreshAccessToken(context);
  const refreshedState = await context.storageState();
  saveSessionStorageState(JSON.stringify(refreshedState));

  return { browser, context };
}

async function closeConnectionQuietly(connection) {
  if (!connection) return;
  try {
    await connection.context.close();
  } catch {
    // ignora — vamos descartar a conexão de qualquer forma
  }
  try {
    await connection.browser.close();
  } catch {
    // ignora
  }
}

let activeConnection = null;

async function withCrmRequest(label, action) {
  return retryForever(label, async () => {
    if (!activeConnection) {
      activeConnection = await connectToCrm();
    }
    try {
      return await action(activeConnection.context);
    } catch (error) {
      await closeConnectionQuietly(activeConnection);
      activeConnection = null;
      throw error;
    }
  });
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA busy_timeout = 5000");

const leadsStmt = db.prepare(
  `SELECT leads.id as id, leads.external_id as external_id, leads.company as company,
     leads.name as name, stages.title as stage_title
   FROM leads
   JOIN stages ON stages.id = leads.stage_id
   ORDER BY leads.company COLLATE NOCASE ASC, leads.name COLLATE NOCASE ASC`,
);

const isFullyFetchedStmt = db.prepare(
  `SELECT 1 FROM lead_notes_sync
   WHERE lead_id = ?
     AND NOT EXISTS (SELECT 1 FROM notes WHERE notes.lead_id = lead_notes_sync.lead_id AND notes.content IS NULL)`,
);

const deleteNotesStmt = db.prepare("DELETE FROM notes WHERE lead_id = ?");
const insertNoteMetaStmt = db.prepare(
  `INSERT INTO notes (id, lead_id, title, content, created_by_name, created_at, updated_at)
   VALUES (?, ?, ?, NULL, ?, ?, ?)`,
);
const upsertSyncStmt = db.prepare(
  `INSERT INTO lead_notes_sync (lead_id, last_synced_at)
   VALUES (?, ?)
   ON CONFLICT(lead_id) DO UPDATE SET last_synced_at = excluded.last_synced_at`,
);
const updateNoteContentStmt = db.prepare(
  `UPDATE notes SET content = ?, title = ?, created_by_name = ?, updated_at = ? WHERE id = ?`,
);

const tagsStmt = db.prepare(
  `SELECT tags.title as title
   FROM lead_tags
   JOIN tags ON tags.id = lead_tags.tag_id
   WHERE lead_tags.lead_id = ?
   ORDER BY tags.title COLLATE NOCASE ASC`,
);

const notesStmt = db.prepare(
  `SELECT title, content, created_at
   FROM notes
   WHERE lead_id = ?
   ORDER BY created_at ASC`,
);

const leads = leadsStmt.all();
console.log(`Export: ${leads.length} leads encontrados. Verificando notas de cada um...`);

const pendingLeads = leads.filter((lead) => !isFullyFetchedStmt.get(lead.id));
console.log(`${leads.length - pendingLeads.length} já estavam 100% cacheados — ${pendingLeads.length} precisam buscar no mktlab.`);

for (const [index, lead] of pendingLeads.entries()) {
  console.log(`[${index + 1}/${pendingLeads.length}] Buscando notas de "${lead.company}"...`);

  const fetchedNotes = await withCrmRequest(`lista de notas — ${lead.company}`, (context) =>
    fetchLeadNotes(context, lead.external_id),
  );

  db.exec("BEGIN");
  try {
    deleteNotesStmt.run(lead.id);
    for (const note of fetchedNotes) {
      insertNoteMetaStmt.run(note.id, lead.id, note.title, note.createdByName, note.createdAt, note.updatedAt);
    }
    upsertSyncStmt.run(lead.id, new Date().toISOString());
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  for (const note of fetchedNotes) {
    const detail = await withCrmRequest(`conteúdo da nota "${note.title}" — ${lead.company}`, (context) =>
      fetchNoteDetail(context, note.id),
    );
    updateNoteContentStmt.run(
      JSON.stringify(detail.content),
      detail.title,
      detail.createdByName,
      detail.updatedAt,
      note.id,
    );
  }
}

await closeConnectionQuietly(activeConnection);
activeConnection = null;

console.log("Todas as notas e conteúdos estão cacheados. Gerando PDF...");

function noteContentToPlainText(contentJson) {
  if (!contentJson) return null;
  try {
    const blocks = JSON.parse(contentJson);
    return blocks.map((block) => block.children.map((child) => child.text).join("")).join("\n");
  } catch {
    return null;
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

const rowsHtml = leads
  .map((lead) => {
    const tags = tagsStmt.all(lead.id).map((row) => row.title);
    const notes = notesStmt.all(lead.id);

    const tagsHtml = tags.length > 0 ? escapeHtml(tags.join(", ")) : "—";

    const notesHtml =
      notes.length === 0
        ? "—"
        : notes
            .map((note) => {
              const plainText = noteContentToPlainText(note.content);
              const bodyHtml =
                plainText === null
                  ? '<span class="note-pending">(conteúdo não sincronizado)</span>'
                  : escapeHtml(plainText).replace(/\n/g, "<br/>");
              return `<div class="note">
                <div class="note-header">${escapeHtml(note.title)} <span class="note-date">(${formatDate(note.created_at)})</span></div>
                <div class="note-body">${bodyHtml}</div>
              </div>`;
            })
            .join("");

    return `<tr>
      <td>${escapeHtml(lead.company)}</td>
      <td>${escapeHtml(lead.name)}</td>
      <td>${escapeHtml(lead.stage_title)}</td>
      <td>${tagsHtml}</td>
      <td>${notesHtml}</td>
    </tr>`;
  })
  .join("");

db.close();

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  @page { size: A4 landscape; margin: 10mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 8px; color: #111; margin: 0; }
  h1 { font-size: 13px; margin: 0 0 4px 0; }
  .meta { font-size: 8px; color: #555; margin-bottom: 6px; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th, td { border: 0.5px solid #ccc; padding: 2px 4px; vertical-align: top; text-align: left; word-wrap: break-word; }
  th { background: #e5e5e5; font-size: 8px; }
  col.company { width: 12%; }
  col.name { width: 12%; }
  col.stage { width: 9%; }
  col.tags { width: 12%; }
  col.notes { width: 55%; }
  tr { page-break-inside: avoid; }
  .note { margin-bottom: 3px; }
  .note:last-child { margin-bottom: 0; }
  .note-header { font-weight: bold; }
  .note-date { font-weight: normal; color: #555; }
  .note-body { white-space: normal; }
  .note-pending { color: #999; font-style: italic; }
</style>
</head>
<body>
  <h1>Export de Leads e Notas — CRM</h1>
  <div class="meta">Gerado em ${escapeHtml(new Date().toLocaleString("pt-BR"))} — ${leads.length} leads</div>
  <table>
    <colgroup>
      <col class="company" /><col class="name" /><col class="stage" /><col class="tags" /><col class="notes" />
    </colgroup>
    <thead>
      <tr><th>Empresa</th><th>Nome</th><th>Etapa</th><th>Tags</th><th>Notas</th></tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;

const pdfBrowser = await chromium.launch();
try {
  const page = await pdfBrowser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.pdf({
    path: outputPath,
    format: "A4",
    landscape: true,
    printBackground: true,
    margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" },
  });
} finally {
  await pdfBrowser.close();
}

console.log(`PDF gerado em: ${outputPath}`);
console.log(`Leads exportados: ${leads.length}`);

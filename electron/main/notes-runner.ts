import { join } from "node:path";
import {
  createNote as createNoteApi,
  fetchLeadNotes,
  fetchNoteDetail,
  updateNote as updateNoteApi,
  type ApiNoteContentBlock,
  type ApiNoteDetail,
} from "@modules/crm/infrastructure/adapters/playwright/notes-api";
import {
  createCrmDataStore,
  type NoteDetailRecord,
  type NoteSummaryRecord,
} from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";
import { withCrmConnection } from "./crm-connection-queue";

function toDetailRecord(note: ApiNoteDetail): NoteDetailRecord {
  return {
    id: note.id,
    title: note.title,
    content: note.content,
    createdByName: note.createdByName,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

export async function getLeadNotes(leadId: number, leadExternalId: string): Promise<NoteSummaryRecord[]> {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    const lastSyncedAt = store.getLeadNotesLastSyncedAt(leadId);
    const today = new Date().toISOString().slice(0, 10);
    if (lastSyncedAt?.slice(0, 10) === today) {
      return store.listLeadNotes(leadId);
    }

    const fetched = await withCrmConnection((connection) => fetchLeadNotes(connection.context, leadExternalId));
    store.replaceLeadNotesCache(
      leadId,
      fetched.map((note) => ({
        id: note.id,
        title: note.title,
        createdByName: note.createdByName,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
      })),
    );
    return store.listLeadNotes(leadId);
  } finally {
    store.close();
  }
}

export async function getNoteDetail(noteId: string, leadId: number): Promise<NoteDetailRecord> {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    const cached = store.getNoteDetail(noteId);
    if (cached) {
      return cached;
    }

    const detail = await withCrmConnection((connection) => fetchNoteDetail(connection.context, noteId));
    const record = toDetailRecord(detail);
    store.upsertNoteDetail(leadId, record);
    return record;
  } finally {
    store.close();
  }
}

export async function prefetchLeadNotesContent(
  leadId: number,
  leadExternalId: string,
  onProgress?: (step: string) => void,
): Promise<void> {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    await withCrmConnection(async (connection) => {
      onProgress?.("Buscando lista de anotações do lead");
      const fetched = await fetchLeadNotes(connection.context, leadExternalId);
      store.replaceLeadNotesCache(
        leadId,
        fetched.map((note) => ({
          id: note.id,
          title: note.title,
          createdByName: note.createdByName,
          createdAt: note.createdAt,
          updatedAt: note.updatedAt,
        })),
      );

      for (const note of fetched) {
        if (store.getNoteDetail(note.id)) {
          continue;
        }
        onProgress?.(`Buscando conteúdo da Nota: ${note.title}`);
        const detail = await fetchNoteDetail(connection.context, note.id);
        store.upsertNoteDetail(leadId, toDetailRecord(detail));
      }
    });
  } finally {
    store.close();
  }
}

export async function createLeadNote(
  leadId: number,
  leadExternalId: string,
  title: string,
  content: ApiNoteContentBlock[],
): Promise<NoteDetailRecord> {
  const created = await withCrmConnection((connection) =>
    createNoteApi(connection.context, { title, content, entityId: leadExternalId }),
  );

  const record = toDetailRecord(created);
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    store.upsertNoteDetail(leadId, record);
  } finally {
    store.close();
  }
  return record;
}

export async function updateLeadNote(
  noteId: string,
  leadId: number,
  title: string,
  content: ApiNoteContentBlock[],
): Promise<NoteDetailRecord> {
  const updated = await withCrmConnection((connection) => updateNoteApi(connection.context, noteId, { title, content }));

  const record = toDetailRecord(updated);
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    store.upsertNoteDetail(leadId, record);
  } finally {
    store.close();
  }
  return record;
}

import type { BrowserContext } from "playwright";
import { requestJson } from "./http-retry";

const API_BASE_URL = "https://mktlab.app/crm/api";

export interface ApiNoteContentBlock {
  id: string;
  type: string;
  children: { text: string }[];
}

export interface ApiNoteSummary {
  id: string;
  title: string;
  entityType: string;
  entityId: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiNoteDetail extends ApiNoteSummary {
  content: ApiNoteContentBlock[];
  plainText: string | null;
}

async function getJson<T>(context: BrowserContext, url: string): Promise<T> {
  return requestJson<T>(() => context.request.get(url), url);
}

export async function fetchLeadNotes(context: BrowserContext, leadExternalId: string): Promise<ApiNoteSummary[]> {
  const url = `${API_BASE_URL}/notes?entityType=LEAD&entityId=${leadExternalId}&page=1&limit=50`;
  const data = await getJson<{ notes: ApiNoteSummary[] }>(context, url);
  return data.notes;
}

export async function fetchNoteDetail(context: BrowserContext, noteId: string): Promise<ApiNoteDetail> {
  return getJson<ApiNoteDetail>(context, `${API_BASE_URL}/notes/${noteId}`);
}

export async function createNote(
  context: BrowserContext,
  input: { title: string; content: ApiNoteContentBlock[]; entityId: string },
): Promise<ApiNoteDetail> {
  const response = await context.request.post(`${API_BASE_URL}/notes`, {
    data: { title: input.title, content: input.content, entityType: "LEAD", entityId: input.entityId },
  });
  if (!response.ok()) {
    throw new Error(`Falha ao criar nota: HTTP ${String(response.status())}`);
  }
  return (await response.json()) as ApiNoteDetail;
}

export async function updateNote(
  context: BrowserContext,
  noteId: string,
  input: { title: string; content: ApiNoteContentBlock[] },
): Promise<ApiNoteDetail> {
  const url = `${API_BASE_URL}/notes/${noteId}`;
  return requestJson<ApiNoteDetail>(
    () => context.request.put(url, { data: { title: input.title, content: input.content } }),
    url,
  );
}

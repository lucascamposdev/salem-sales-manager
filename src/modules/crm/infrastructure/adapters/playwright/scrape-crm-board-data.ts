import type { BrowserContext } from "playwright";
import { requestJson } from "./http-retry";

const API_BASE_URL = "https://mktlab.app/crm/api";

export interface ApiBoard {
  id: string;
  title: string;
  boardType: string;
}

export interface ApiColumn {
  id: string;
  title: string;
  order: number;
  boardId: string;
}

export interface ApiCardTag {
  tagId: string;
  tagTitle: string;
  tagColor: string;
}

export interface ApiCard {
  id: string;
  columnId: string;
  title: string;
  createdAt: string;
  columnUpdatedAt: string;
  companyName: string;
  companyNationality: string | null;
  tags: ApiCardTag[];
  phone: string | null;
  temperature: string | null;
  owner: { id: string };
}

export interface ApiCurrentUser {
  id: string;
  identityId: string;
  name: string;
  email: string;
}

interface ApiLeadsListResponse {
  cards: ApiCard[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface ApiPersonalizedFilter {
  id: string;
  name: string;
  ownerId: string;
}

async function getJson<T>(context: BrowserContext, url: string): Promise<T> {
  return requestJson<T>(() => context.request.get(url), url);
}

export async function fetchBoards(context: BrowserContext): Promise<ApiBoard[]> {
  return getJson<ApiBoard[]>(context, `${API_BASE_URL}/boards/list?boardType=LEAD`);
}

export async function fetchColumns(context: BrowserContext, boardId: string): Promise<ApiColumn[]> {
  const data = await getJson<{ columns: ApiColumn[] }>(context, `${API_BASE_URL}/columns/${boardId}`);
  return data.columns;
}

export async function fetchCurrentUser(context: BrowserContext): Promise<ApiCurrentUser> {
  return getJson<ApiCurrentUser>(context, `${API_BASE_URL}/users/me`);
}

export async function fetchFilters(context: BrowserContext): Promise<ApiPersonalizedFilter[]> {
  const data = await getJson<{ personalizedFilters: ApiPersonalizedFilter[] }>(
    context,
    `${API_BASE_URL}/filters/leads/list`,
  );
  return data.personalizedFilters;
}

function buildLeadsListUrl(columnId: string, limit: number, personalizedFilterId: string, cursor?: string): string {
  const url = new URL(`${API_BASE_URL}/leads/list`);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("columnId", columnId);
  url.searchParams.set("personalizedFilterId", personalizedFilterId);
  if (cursor) {
    url.searchParams.set("cursor", cursor);
  }
  return url.toString();
}

export async function fetchAllCardsForColumn(
  context: BrowserContext,
  columnId: string,
  personalizedFilterId = "",
): Promise<ApiCard[]> {
  const probe = await getJson<ApiLeadsListResponse>(context, buildLeadsListUrl(columnId, 1, personalizedFilterId));
  if (probe.total <= probe.cards.length) {
    return probe.cards;
  }

  const full = await getJson<ApiLeadsListResponse>(
    context,
    buildLeadsListUrl(columnId, probe.total, personalizedFilterId),
  );
  const cards = [...full.cards];

  let cursor = full.hasMore ? full.nextCursor : null;
  while (cursor) {
    const next = await getJson<ApiLeadsListResponse>(
      context,
      buildLeadsListUrl(columnId, probe.total, personalizedFilterId, cursor),
    );
    cards.push(...next.cards);
    cursor = next.hasMore ? next.nextCursor : null;
  }

  return cards;
}

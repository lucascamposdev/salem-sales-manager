import { contextBridge, ipcRenderer } from "electron";
import {
  appEchoResultSchema,
  appGetVersionResultSchema,
  type AppEchoResponse,
  type AppGetVersionResponse,
} from "@shared/ipc/schemas/app.schema";
import {
  crmAutoSyncResultSchema,
  crmSyncProgressEventSchema,
  crmSyncResultSchema,
  type CrmAutoSyncResponse,
  type CrmSyncProgressEvent,
  type CrmSyncResponse,
} from "@shared/ipc/schemas/crm.schema";
import {
  filtersListResultSchema,
  filtersUpdateResultSchema,
  type FiltersListResponse,
  type FiltersUpdateRequest,
} from "@shared/ipc/schemas/filters.schema";
import { homeGetDataResultSchema, type HomeGetDataResponse } from "@shared/ipc/schemas/home.schema";
import {
  notesCreateResultSchema,
  notesGetDetailResultSchema,
  notesListResultSchema,
  notesUpdateResultSchema,
  type NoteDetail,
  type NoteSummary,
  type NotesCreateRequest,
  type NotesGetDetailRequest,
  type NotesListRequest,
  type NotesUpdateRequest,
} from "@shared/ipc/schemas/notes.schema";
import {
  stageGetLeadResultSchema,
  stageGetLeadsResultSchema,
  stageSearchLeadsResultSchema,
  type StageGetLeadRequest,
  type StageGetLeadResponse,
  type StageGetLeadsRequest,
  type StageGetLeadsResponse,
  type StageSearchLeadsRequest,
  type StageSearchLeadsResponse,
} from "@shared/ipc/schemas/stage.schema";
import {
  settingsGetResultSchema,
  settingsUpdateResultSchema,
  type SettingsGetResponse,
  type SettingsUpdateRequest,
} from "@shared/ipc/schemas/settings.schema";
import {
  executionsAddResultSchema,
  executionsListResultSchema,
  executionsRemoveAllResultSchema,
  executionsRemoveResultSchema,
  executionsSetExecutionsResultSchema,
  type ExecutionQueueLead,
  type ExecutionsAddRequest,
  type ExecutionsListRequest,
  type ExecutionsRemoveAllRequest,
  type ExecutionsRemoveRequest,
  type ExecutionsSetExecutionsRequest,
} from "@shared/ipc/schemas/executions.schema";
import {
  callsGetSipConfigResultSchema,
  callsHangupResultSchema,
  callsStartResultSchema,
  type CallsHangupRequest,
  type CallsSipConfig,
  type CallsStartRequest,
  type CallsStartResponse,
} from "@shared/ipc/schemas/calls.schema";
import {
  integrationsListResultSchema,
  integrationsSnapshotSchema,
  type IntegrationsSnapshot,
} from "@shared/ipc/schemas/integrations.schema";
import {
  leadsOpenInChromeResultSchema,
  leadsUpdateTemperatureResultSchema,
  type LeadsOpenInChromeRequest,
  type LeadsUpdateTemperatureRequest,
  type LeadsUpdateTemperatureResponse,
} from "@shared/ipc/schemas/leads.schema";
import {
  leadsMoveStageResultSchema,
  type LeadsMoveStageRequest,
  type LeadsMoveStageResponse,
} from "@shared/ipc/schemas/lead-stage-move.schema";
import {
  executionsSaveLeadExecutionResultSchema,
  type ExecutionsSaveLeadExecutionRequest,
} from "@shared/ipc/schemas/lead-execution.schema";
import {
  tagsAddToLeadResultSchema,
  tagsListResultSchema,
  tagsRemoveFromLeadResultSchema,
  type TagsAddToLeadRequest,
  type TagsAddToLeadResponse,
  type TagsListResponse,
  type TagsRemoveFromLeadRequest,
  type TagsRemoveFromLeadResponse,
} from "@shared/ipc/schemas/tags.schema";
import {
  whatsappTemplatesCreateResultSchema,
  whatsappTemplatesDeleteResultSchema,
  whatsappTemplatesListResultSchema,
  whatsappTemplatesUpdateResultSchema,
  type WhatsappTemplate,
  type WhatsappTemplatesCreateRequest,
  type WhatsappTemplatesDeleteRequest,
  type WhatsappTemplatesUpdateRequest,
} from "@shared/ipc/schemas/whatsapp-templates.schema";
import {
  whatsappTestConnectionResultSchema,
  type WhatsappTestConnectionRequest,
  type WhatsappTestConnectionResponse,
} from "@shared/ipc/schemas/whatsapp.schema";
import { IpcHandlerError } from "@shared/ipc/ipc-error";
import type { SalemSalesManagerApi } from "@shared/ipc/preload-api.types";
import { IpcChannels } from "../ipc/channels";

async function getVersion(): Promise<AppGetVersionResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.APP_GET_VERSION);
  const result = appGetVersionResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function echo(message: string): Promise<AppEchoResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.APP_ECHO, { message });
  const result = appEchoResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function syncCrm(): Promise<CrmSyncResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.CRM_SYNC);
  const result = crmSyncResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function autoSyncCrm(): Promise<CrmAutoSyncResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.CRM_AUTO_SYNC);
  const result = crmAutoSyncResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

function onCrmSyncProgress(callback: (event: CrmSyncProgressEvent) => void): () => void {
  const listener = (_event: unknown, raw: unknown): void => {
    callback(crmSyncProgressEventSchema.parse(raw));
  };
  ipcRenderer.on(IpcChannels.CRM_SYNC_PROGRESS, listener);
  return () => {
    ipcRenderer.removeListener(IpcChannels.CRM_SYNC_PROGRESS, listener);
  };
}

function confirmLogin(): void {
  ipcRenderer.send(IpcChannels.LOGIN_CONFIRM);
}

function onLoginRequired(callback: () => void): () => void {
  const listener = (): void => callback();
  ipcRenderer.on(IpcChannels.LOGIN_REQUIRED, listener);
  return () => {
    ipcRenderer.removeListener(IpcChannels.LOGIN_REQUIRED, listener);
  };
}

function onLoginFailed(callback: () => void): () => void {
  const listener = (): void => callback();
  ipcRenderer.on(IpcChannels.LOGIN_FAILED, listener);
  return () => {
    ipcRenderer.removeListener(IpcChannels.LOGIN_FAILED, listener);
  };
}

function onLoginSucceeded(callback: () => void): () => void {
  const listener = (): void => callback();
  ipcRenderer.on(IpcChannels.LOGIN_SUCCEEDED, listener);
  return () => {
    ipcRenderer.removeListener(IpcChannels.LOGIN_SUCCEEDED, listener);
  };
}

async function getHomeData(): Promise<HomeGetDataResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.HOME_GET_DATA);
  const result = homeGetDataResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

function logout(): void {
  ipcRenderer.send(IpcChannels.AUTH_LOGOUT);
}

async function listFilters(): Promise<FiltersListResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.FILTERS_LIST);
  const result = filtersListResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function updateFilter(input: FiltersUpdateRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.FILTERS_UPDATE, input);
  const result = filtersUpdateResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function getStageLeads(input: StageGetLeadsRequest): Promise<StageGetLeadsResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.STAGE_GET_LEADS, input);
  const result = stageGetLeadsResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function getStageLead(input: StageGetLeadRequest): Promise<StageGetLeadResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.STAGE_GET_LEAD, input);
  const result = stageGetLeadResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function searchLeads(input: StageSearchLeadsRequest): Promise<StageSearchLeadsResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.STAGE_SEARCH_LEADS, input);
  const result = stageSearchLeadsResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function listNotes(input: NotesListRequest): Promise<NoteSummary[]> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.NOTES_LIST, input);
  const result = notesListResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function getNoteDetail(input: NotesGetDetailRequest): Promise<NoteDetail> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.NOTES_GET_DETAIL, input);
  const result = notesGetDetailResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function createNote(input: NotesCreateRequest): Promise<NoteDetail> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.NOTES_CREATE, input);
  const result = notesCreateResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function updateNote(input: NotesUpdateRequest): Promise<NoteDetail> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.NOTES_UPDATE, input);
  const result = notesUpdateResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function getSettings(): Promise<SettingsGetResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.SETTINGS_GET);
  const result = settingsGetResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function updateSettings(input: SettingsUpdateRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.SETTINGS_UPDATE, input);
  const result = settingsUpdateResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function listExecutions(input: ExecutionsListRequest): Promise<ExecutionQueueLead[]> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.EXECUTIONS_LIST, input);
  const result = executionsListResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function addExecutions(input: ExecutionsAddRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.EXECUTIONS_ADD, input);
  const result = executionsAddResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function removeExecution(input: ExecutionsRemoveRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.EXECUTIONS_REMOVE, input);
  const result = executionsRemoveResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function removeAllExecutions(input: ExecutionsRemoveAllRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.EXECUTIONS_REMOVE_ALL, input);
  const result = executionsRemoveAllResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function setExecutions(input: ExecutionsSetExecutionsRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.EXECUTIONS_SET_EXECUTIONS, input);
  const result = executionsSetExecutionsResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function getSipConfig(): Promise<CallsSipConfig> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.CALLS_GET_SIP_CONFIG);
  const result = callsGetSipConfigResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function startCall(input: CallsStartRequest): Promise<CallsStartResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.CALLS_START, input);
  const result = callsStartResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function hangupCall(input: CallsHangupRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.CALLS_HANGUP, input);
  const result = callsHangupResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function listIntegrations(): Promise<IntegrationsSnapshot> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.INTEGRATIONS_LIST);
  const result = integrationsListResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

function onIntegrationsQueueUpdated(callback: (snapshot: IntegrationsSnapshot) => void): () => void {
  const listener = (_event: unknown, raw: unknown): void => {
    callback(integrationsSnapshotSchema.parse(raw));
  };
  ipcRenderer.on(IpcChannels.INTEGRATIONS_QUEUE_UPDATED, listener);
  return () => {
    ipcRenderer.removeListener(IpcChannels.INTEGRATIONS_QUEUE_UPDATED, listener);
  };
}

async function listAllTags(): Promise<TagsListResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.TAGS_LIST);
  const result = tagsListResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function addTagToLead(input: TagsAddToLeadRequest): Promise<TagsAddToLeadResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.TAGS_ADD_TO_LEAD, input);
  const result = tagsAddToLeadResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function removeTagFromLead(input: TagsRemoveFromLeadRequest): Promise<TagsRemoveFromLeadResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.TAGS_REMOVE_FROM_LEAD, input);
  const result = tagsRemoveFromLeadResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function updateLeadTemperature(input: LeadsUpdateTemperatureRequest): Promise<LeadsUpdateTemperatureResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.LEADS_UPDATE_TEMPERATURE, input);
  const result = leadsUpdateTemperatureResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function openLeadInChrome(input: LeadsOpenInChromeRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.LEADS_OPEN_IN_CHROME, input);
  const result = leadsOpenInChromeResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function moveLeadStage(input: LeadsMoveStageRequest): Promise<LeadsMoveStageResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.LEADS_MOVE_STAGE, input);
  const result = leadsMoveStageResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function saveLeadExecution(input: ExecutionsSaveLeadExecutionRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.EXECUTIONS_SAVE_LEAD_EXECUTION, input);
  const result = executionsSaveLeadExecutionResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function listWhatsappTemplates(): Promise<WhatsappTemplate[]> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.WHATSAPP_TEMPLATES_LIST);
  const result = whatsappTemplatesListResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function createWhatsappTemplate(input: WhatsappTemplatesCreateRequest): Promise<WhatsappTemplate> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.WHATSAPP_TEMPLATES_CREATE, input);
  const result = whatsappTemplatesCreateResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function updateWhatsappTemplate(input: WhatsappTemplatesUpdateRequest): Promise<WhatsappTemplate> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.WHATSAPP_TEMPLATES_UPDATE, input);
  const result = whatsappTemplatesUpdateResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

async function deleteWhatsappTemplate(input: WhatsappTemplatesDeleteRequest): Promise<void> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.WHATSAPP_TEMPLATES_DELETE, input);
  const result = whatsappTemplatesDeleteResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
}

async function testWhatsappConnection(input: WhatsappTestConnectionRequest): Promise<WhatsappTestConnectionResponse> {
  const raw: unknown = await ipcRenderer.invoke(IpcChannels.WHATSAPP_TEST_CONNECTION, input);
  const result = whatsappTestConnectionResultSchema.parse(raw);
  if (!result.ok) {
    throw new IpcHandlerError(result.error.code, result.error.message);
  }
  return result.data;
}

const api: SalemSalesManagerApi = {
  app: {
    getVersion,
    echo,
  },
  crm: {
    sync: syncCrm,
    autoSync: autoSyncCrm,
    onSyncProgress: onCrmSyncProgress,
  },
  login: {
    confirm: confirmLogin,
    onRequired: onLoginRequired,
    onFailed: onLoginFailed,
    onSucceeded: onLoginSucceeded,
  },
  home: {
    getData: getHomeData,
  },
  filters: {
    list: listFilters,
    update: updateFilter,
  },
  stage: {
    getLeads: getStageLeads,
    getLead: getStageLead,
    searchLeads,
  },
  notes: {
    list: listNotes,
    getDetail: getNoteDetail,
    create: createNote,
    update: updateNote,
  },
  settings: {
    get: getSettings,
    update: updateSettings,
  },
  executions: {
    list: listExecutions,
    add: addExecutions,
    remove: removeExecution,
    removeAll: removeAllExecutions,
    setExecutions,
    saveLeadExecution,
  },
  calls: {
    getSipConfig,
    start: startCall,
    hangup: hangupCall,
  },
  integrations: {
    list: listIntegrations,
    onQueueUpdated: onIntegrationsQueueUpdated,
  },
  tags: {
    list: listAllTags,
    addToLead: addTagToLead,
    removeFromLead: removeTagFromLead,
  },
  leads: {
    updateTemperature: updateLeadTemperature,
    openInChrome: openLeadInChrome,
    moveStage: moveLeadStage,
  },
  auth: {
    logout,
  },
  whatsappTemplates: {
    list: listWhatsappTemplates,
    create: createWhatsappTemplate,
    update: updateWhatsappTemplate,
    delete: deleteWhatsappTemplate,
  },
  whatsapp: {
    testConnection: testWhatsappConnection,
  },
};

contextBridge.exposeInMainWorld("api", api);

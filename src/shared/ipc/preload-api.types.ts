import type { AppEchoResponse, AppGetVersionResponse } from "./schemas/app.schema";
import type { CrmAutoSyncResponse, CrmSyncProgressEvent, CrmSyncResponse } from "./schemas/crm.schema";
import type { FiltersListResponse, FiltersUpdateRequest } from "./schemas/filters.schema";
import type { HomeGetDataResponse } from "./schemas/home.schema";
import type {
  NoteDetail,
  NoteSummary,
  NotesCreateRequest,
  NotesGetDetailRequest,
  NotesListRequest,
  NotesUpdateRequest,
} from "./schemas/notes.schema";
import type {
  StageGetLeadRequest,
  StageGetLeadResponse,
  StageGetLeadsRequest,
  StageGetLeadsResponse,
  StageSearchLeadsRequest,
  StageSearchLeadsResponse,
} from "./schemas/stage.schema";
import type { SettingsGetResponse, SettingsUpdateRequest } from "./schemas/settings.schema";
import type {
  ExecutionQueueLead,
  ExecutionsAddRequest,
  ExecutionsListRequest,
  ExecutionsRemoveAllRequest,
  ExecutionsRemoveRequest,
  ExecutionsSetExecutionsRequest,
} from "./schemas/executions.schema";
import type {
  CallsHangupRequest,
  CallsSipConfig,
  CallsStartRequest,
  CallsStartResponse,
} from "./schemas/calls.schema";
import type { IntegrationsSnapshot } from "./schemas/integrations.schema";
import type {
  LeadsOpenInChromeRequest,
  LeadsUpdateTemperatureRequest,
  LeadsUpdateTemperatureResponse,
} from "./schemas/leads.schema";
import type { LeadsMoveStageRequest, LeadsMoveStageResponse } from "./schemas/lead-stage-move.schema";
import type { ExecutionsSaveLeadExecutionRequest } from "./schemas/lead-execution.schema";
import type {
  TagsAddToLeadRequest,
  TagsAddToLeadResponse,
  TagsListResponse,
  TagsRemoveFromLeadRequest,
  TagsRemoveFromLeadResponse,
} from "./schemas/tags.schema";
import type {
  WhatsappTemplate,
  WhatsappTemplatesCreateRequest,
  WhatsappTemplatesDeleteRequest,
  WhatsappTemplatesUpdateRequest,
} from "./schemas/whatsapp-templates.schema";
import type { WhatsappTestConnectionRequest, WhatsappTestConnectionResponse } from "./schemas/whatsapp.schema";

export interface SalemSalesManagerApi {
  app: {
    getVersion: () => Promise<AppGetVersionResponse>;
    echo: (message: string) => Promise<AppEchoResponse>;
  };
  crm: {
    sync: () => Promise<CrmSyncResponse>;
    autoSync: () => Promise<CrmAutoSyncResponse>;
    onSyncProgress: (callback: (event: CrmSyncProgressEvent) => void) => () => void;
  };
  login: {
    confirm: () => void;
    onRequired: (callback: () => void) => () => void;
    onFailed: (callback: () => void) => () => void;
    onSucceeded: (callback: () => void) => () => void;
  };
  home: {
    getData: () => Promise<HomeGetDataResponse>;
  };
  filters: {
    list: () => Promise<FiltersListResponse>;
    update: (input: FiltersUpdateRequest) => Promise<void>;
  };
  stage: {
    getLeads: (input: StageGetLeadsRequest) => Promise<StageGetLeadsResponse>;
    getLead: (input: StageGetLeadRequest) => Promise<StageGetLeadResponse>;
    searchLeads: (input: StageSearchLeadsRequest) => Promise<StageSearchLeadsResponse>;
  };
  notes: {
    list: (input: NotesListRequest) => Promise<NoteSummary[]>;
    getDetail: (input: NotesGetDetailRequest) => Promise<NoteDetail>;
    create: (input: NotesCreateRequest) => Promise<NoteDetail>;
    update: (input: NotesUpdateRequest) => Promise<NoteDetail>;
  };
  settings: {
    get: () => Promise<SettingsGetResponse>;
    update: (input: SettingsUpdateRequest) => Promise<void>;
  };
  executions: {
    list: (input: ExecutionsListRequest) => Promise<ExecutionQueueLead[]>;
    add: (input: ExecutionsAddRequest) => Promise<void>;
    remove: (input: ExecutionsRemoveRequest) => Promise<void>;
    removeAll: (input: ExecutionsRemoveAllRequest) => Promise<void>;
    setExecutions: (input: ExecutionsSetExecutionsRequest) => Promise<void>;
    saveLeadExecution: (input: ExecutionsSaveLeadExecutionRequest) => Promise<void>;
  };
  calls: {
    getSipConfig: () => Promise<CallsSipConfig>;
    start: (input: CallsStartRequest) => Promise<CallsStartResponse>;
    hangup: (input: CallsHangupRequest) => Promise<void>;
  };
  integrations: {
    list: () => Promise<IntegrationsSnapshot>;
    onQueueUpdated: (callback: (snapshot: IntegrationsSnapshot) => void) => () => void;
  };
  tags: {
    list: () => Promise<TagsListResponse>;
    addToLead: (input: TagsAddToLeadRequest) => Promise<TagsAddToLeadResponse>;
    removeFromLead: (input: TagsRemoveFromLeadRequest) => Promise<TagsRemoveFromLeadResponse>;
  };
  leads: {
    updateTemperature: (input: LeadsUpdateTemperatureRequest) => Promise<LeadsUpdateTemperatureResponse>;
    openInChrome: (input: LeadsOpenInChromeRequest) => Promise<void>;
    moveStage: (input: LeadsMoveStageRequest) => Promise<LeadsMoveStageResponse>;
  };
  auth: {
    logout: () => void;
  };
  whatsappTemplates: {
    list: () => Promise<WhatsappTemplate[]>;
    create: (input: WhatsappTemplatesCreateRequest) => Promise<WhatsappTemplate>;
    update: (input: WhatsappTemplatesUpdateRequest) => Promise<WhatsappTemplate>;
    delete: (input: WhatsappTemplatesDeleteRequest) => Promise<void>;
  };
  whatsapp: {
    testConnection: (input: WhatsappTestConnectionRequest) => Promise<WhatsappTestConnectionResponse>;
  };
}

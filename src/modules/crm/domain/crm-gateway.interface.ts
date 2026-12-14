export type CrmSessionStatus = "AUTHENTICATED" | "EXPIRED" | "REQUIRES_LOGIN";

export interface CrmLeadData {
  externalId: string;
  name: string;
  phone: string;
  stage: string | null;
  raw: Record<string, unknown>;
}

export interface FindLeadCriteria {
  externalId: string;
}

export interface MoveCardParams {
  leadExternalId: string;
  targetStage: string;
}

export interface AddCommentParams {
  leadExternalId: string;
  text: string;
}

export interface CrmGateway {
  ensureSession(): Promise<CrmSessionStatus>;
  findLead(criteria: FindLeadCriteria): Promise<CrmLeadData | null>;
  moveCard(params: MoveCardParams): Promise<void>;
  addComment(params: AddCommentParams): Promise<void>;
}

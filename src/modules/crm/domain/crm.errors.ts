export class CrmSessionExpiredError extends Error {
  constructor() {
    super("Sessão do CRM expirada. É necessário novo login.");
    this.name = "CrmSessionExpiredError";
  }
}

export class CrmLeadNotFoundError extends Error {
  constructor(public readonly externalId: string) {
    super(`Lead ${externalId} não encontrado no CRM.`);
    this.name = "CrmLeadNotFoundError";
  }
}

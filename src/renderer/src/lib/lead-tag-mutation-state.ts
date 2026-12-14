import type { StageLeadTag } from "@shared/ipc/schemas/stage.schema"

const pendingByLeadId = new Map<number, Promise<StageLeadTag[]>>()
const resolvedTagsByLeadId = new Map<number, StageLeadTag[]>()
const failedErrorByLeadId = new Map<number, string>()

export function getPendingTagMutation(leadId: number): Promise<StageLeadTag[]> | undefined {
  return pendingByLeadId.get(leadId)
}

export function getResolvedTags(leadId: number): StageLeadTag[] | undefined {
  return resolvedTagsByLeadId.get(leadId)
}

export function takeFailedTagMutationError(leadId: number): string | undefined {
  const message = failedErrorByLeadId.get(leadId)
  failedErrorByLeadId.delete(leadId)
  return message
}

export function trackTagMutation(leadId: number, promise: Promise<StageLeadTag[]>): void {
  pendingByLeadId.set(leadId, promise)
  failedErrorByLeadId.delete(leadId)
  promise
    .then((tags) => {
      resolvedTagsByLeadId.set(leadId, tags)
    })
    .catch((error: unknown) => {
      failedErrorByLeadId.set(leadId, error instanceof Error ? error.message : "Erro ao atualizar as tags do lead.")
    })
    .finally(() => {
      if (pendingByLeadId.get(leadId) === promise) {
        pendingByLeadId.delete(leadId)
      }
    })
}

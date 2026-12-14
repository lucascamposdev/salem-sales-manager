import type { StageLeadTag } from "@shared/ipc/schemas/stage.schema"

const pendingByLeadId = new Map<number, Promise<StageLeadTag[]>>()
const resolvedTagsByLeadId = new Map<number, StageLeadTag[]>()

export function getPendingTagMutation(leadId: number): Promise<StageLeadTag[]> | undefined {
  return pendingByLeadId.get(leadId)
}

export function getResolvedTags(leadId: number): StageLeadTag[] | undefined {
  return resolvedTagsByLeadId.get(leadId)
}

export function trackTagMutation(leadId: number, promise: Promise<StageLeadTag[]>): void {
  pendingByLeadId.set(leadId, promise)
  promise
    .then((tags) => {
      resolvedTagsByLeadId.set(leadId, tags)
    })
    .catch(() => {
      // Nunca deve acontecer (addLeadTag/removeLeadTag só resolvem, com retry
      // indefinido no main process) — se acontecer, não há tags novas pra cachear.
    })
    .finally(() => {
      if (pendingByLeadId.get(leadId) === promise) {
        pendingByLeadId.delete(leadId)
      }
    })
}

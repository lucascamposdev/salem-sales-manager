const pendingByLeadId = new Map<number, Promise<string>>()
const resolvedTitleByLeadId = new Map<number, string>()

export function getPendingTemperatureMutation(leadId: number): Promise<string> | undefined {
  return pendingByLeadId.get(leadId)
}

export function getResolvedTemperatureTitle(leadId: number): string | undefined {
  return resolvedTitleByLeadId.get(leadId)
}

export function trackTemperatureMutation(leadId: number, promise: Promise<string>): void {
  pendingByLeadId.set(leadId, promise)
  promise
    .then((title) => {
      resolvedTitleByLeadId.set(leadId, title)
    })
    .catch(() => {
      // Nunca deve acontecer — updateLeadTemperature só resolve, com retry
      // indefinido no main process. Sem título novo pra cachear aqui.
    })
    .finally(() => {
      if (pendingByLeadId.get(leadId) === promise) {
        pendingByLeadId.delete(leadId)
      }
    })
}

const pendingByLeadId = new Map<number, Promise<string>>()
const resolvedTitleByLeadId = new Map<number, string>()
const failedErrorByLeadId = new Map<number, string>()

export function getPendingTemperatureMutation(leadId: number): Promise<string> | undefined {
  return pendingByLeadId.get(leadId)
}

export function getResolvedTemperatureTitle(leadId: number): string | undefined {
  return resolvedTitleByLeadId.get(leadId)
}

export function takeFailedTemperatureMutationError(leadId: number): string | undefined {
  const message = failedErrorByLeadId.get(leadId)
  failedErrorByLeadId.delete(leadId)
  return message
}

export function trackTemperatureMutation(leadId: number, promise: Promise<string>): void {
  pendingByLeadId.set(leadId, promise)
  failedErrorByLeadId.delete(leadId)
  promise
    .then((title) => {
      resolvedTitleByLeadId.set(leadId, title)
    })
    .catch((error: unknown) => {
      failedErrorByLeadId.set(leadId, error instanceof Error ? error.message : "Erro ao atualizar a temperatura do lead.")
    })
    .finally(() => {
      if (pendingByLeadId.get(leadId) === promise) {
        pendingByLeadId.delete(leadId)
      }
    })
}

function pluralize(value: number, singular: string, plural: string): string {
  return `${value} ${value === 1 ? singular : plural}`
}

export function formatRelativeTimeParts(value: string | null, now: number): string | null {
  if (!value) {
    return null
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  const diffMs = Math.max(0, now - date.getTime())
  const minutes = Math.floor(diffMs / 60_000)
  if (minutes < 60) {
    return pluralize(minutes, "minuto", "minutos")
  }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return pluralize(hours, "hora", "horas")
  }

  const days = Math.floor(hours / 24)
  return pluralize(days, "dia", "dias")
}

export function formatRelativeTimeAgo(value: string | null, now: number): string | null {
  const parts = formatRelativeTimeParts(value, now)
  return parts ? `há ${parts}` : null
}

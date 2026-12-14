const TEMPERATURE_LABELS: Record<string, string> = {
  HOT: "Quente",
  WARM: "Morno",
  COLD: "Frio",
};

export function translateTemperature(raw: string): string {
  const known = TEMPERATURE_LABELS[raw];
  if (known) {
    return known;
  }
  return raw.charAt(0) + raw.slice(1).toLowerCase();
}

export function normalizeCountry(raw: string | null): string | null {
  if (!raw) {
    return null;
  }
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

export function formatPhoneNumber(raw: string | null): string | null {
  if (!raw) {
    return null;
  }

  const digits = raw.replace(/\D/g, "");
  let country: string;
  let area: string;
  let local: string;

  if (digits.length === 12 || digits.length === 13) {
    country = digits.slice(0, 2);
    area = digits.slice(2, 4);
    local = digits.slice(4);
  } else if (digits.length === 10 || digits.length === 11) {
    country = "55";
    area = digits.slice(0, 2);
    local = digits.slice(2);
  } else {
    return raw;
  }

  const localFormatted =
    local.length === 9 ? `${local.slice(0, 5)}-${local.slice(5)}` : `${local.slice(0, 4)}-${local.slice(4)}`;

  return `+${country} (${area}) ${localFormatted}`;
}

export interface RgbColor {
  r: number
  g: number
  b: number
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = hex.replace("#", "")
  const value = normalized.length === 3 ? normalized.split("").map((c) => c + c).join("") : normalized

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  }
}

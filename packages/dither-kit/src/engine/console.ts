// The console's lines: their levels and the ink each level prints in, a
// theme token with the swatch it falls back from. Framework-free.

export type ConsoleLevel = "info" | "success" | "warn" | "error"
export type ConsoleLine = { text: string; level?: ConsoleLevel; at?: string }

/** A level's ink, as a CSS colour. */
export const CONSOLE_INK: Record<ConsoleLevel, string> = {
  info: "var(--muted-foreground)",
  success: "var(--swatch-green, currentColor)",
  warn: "var(--swatch-orange, currentColor)",
  error: "var(--swatch-red, currentColor)",
}

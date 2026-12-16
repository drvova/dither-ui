// A wallet card's figures, shared by every layer: its four actions, the
// balance as the characters it prints (or the mask), the key each printed
// place goes by, and the short form of an address. Framework-free.

/** The change pill's ground: its own colour at this share over the card,
 * light enough that the change, printed in that colour, reads at 4.5:1 in
 * the light theme's deeper swatches. */
export const CHANGE_TINT = 0.1

export type WalletAction = "send" | "deposit" | "swap" | "buy"

export const WALLET_ACTIONS: { name: WalletAction; glyph: string; label: string }[] = [
  { name: "send", glyph: "↑", label: "Send" },
  { name: "deposit", glyph: "↓", label: "Deposit" },
  { name: "swap", glyph: "⇄", label: "Swap" },
  { name: "buy", glyph: "+", label: "Buy" },
]

const FMT = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const MASK = "*******"

/** One key a printed place of the balance, its last character the figure:
 * a place whose figure, account or masking changed is a new key, so it
 * rises in again; the rest stay. */
export function balanceKeys(account: string | undefined, hidden: boolean, currency: string, balance: number): string[] {
  const digits = hidden ? MASK.split("") : `${currency}${FMT.format(balance)}`.split("")
  return digits.map((c, i) => `${account}-${hidden}-${i}-${c}`)
}

/** An address shortened to its head and tail once it is long. */
export const shortAddress = (a: string): string => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a)

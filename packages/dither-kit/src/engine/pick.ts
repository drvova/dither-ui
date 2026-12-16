// The pickers' shared rules, framework-free: the one query filter every
// picker types into, a command list's groups, a tag field's commit, an
// @-mention's detection and insertion, a scrubbed number's snap and a
// cascade's levels.

/** The items whose text holds the query, case and edge spaces aside;
 * every item while the query is blank. */
export function filterByQuery<T>(items: readonly T[], query: string, text: (item: T) => string): readonly T[] {
  const q = query.trim().toLowerCase()
  return q ? items.filter((item) => text(item).toLowerCase().includes(q)) : items
}

/** The first enabled option from the start or the end, or -1. */
export function edgeEnabled(options: readonly { disabled?: boolean }[], toEnd: boolean): number {
  const enabled = options.map((o, i) => ({ o, i })).filter(({ o }) => !o.disabled)
  return enabled[toEnd ? enabled.length - 1 : 0]?.i ?? -1
}

/** Items in their groups, in the order each group first appears;
 * ungrouped items fall under "". */
export function groupItems<T extends { group?: string }>(items: readonly T[]): Map<string, T[]> {
  const out = new Map<string, T[]>()
  for (const item of items) {
    const g = item.group ?? ""
    if (!out.has(g)) out.set(g, [])
    out.get(g)!.push(item)
  }
  return out
}

/** What committing a tag's draft does: the tags with it added; "clear"
 * when it is already there (the draft empties, nothing is added); null
 * when it is blank or the field is full (nothing happens). */
export function commitTag(current: readonly string[], draft: string, max: number): string[] | "clear" | null {
  const tag = draft.trim()
  if (!tag || current.length >= max) return null
  if (current.some((t) => t.toLowerCase() === tag.toLowerCase())) return "clear"
  return [...current, tag]
}

/** Keys that move no caret: their keyup never opens a mention list. */
export const MENTION_STILL_KEYS = new Set(["Escape", "Shift", "Control", "Alt", "Meta", "Enter"])

/** The @-mention being typed before the caret: its query and where its
 * `@` stands; null when none is. */
export function mentionAt(text: string, caret: number): { query: string; start: number } | null {
  const m = text.slice(0, caret).match(/@([\w-]*)$/)
  return m ? { query: m[1], start: caret - m[1].length - 1 } : null
}

/** The text with the mention from `start` to the caret replaced by
 * `@option ` and the caret after it. */
export function insertMention(text: string, start: number, caret: number, option: string) {
  return { text: `${text.slice(0, start)}@${option} ${text.slice(caret)}`, caret: start + option.length + 2 }
}

/** The decimals a step is written with. */
export function stepDecimals(step: number): number {
  const s = String(step)
  return s.includes(".") ? s.split(".")[1].length : 0
}

/** A number as a stepped field shows it: whole as it is, else at the
 * step's decimals. */
export const showStepped = (value: number, step: number): string =>
  Number.isInteger(value) ? String(value) : value.toFixed(stepDecimals(step))

/** A number snapped to the step, its float noise trimmed to the step's
 * decimals, held in the bounds. */
export function snapToStep(next: number, s: { step: number; min: number; max: number }): number {
  const snapped = Math.round(next / s.step) * s.step
  const rounded = Number(snapped.toFixed(stepDecimals(s.step)))
  return Math.min(s.max, Math.max(s.min, rounded))
}

/** One node of a cascade's tree. */
export interface CascadeNode {
  value: string
  children?: CascadeNode[]
}

/** The nodes a cascade offers at `depth` under the chosen path; none once
 * the path leaves the tree. */
export function cascadeLevel(
  tree: readonly CascadeNode[],
  path: readonly string[],
  depth: number,
): readonly CascadeNode[] {
  let level = tree
  for (let d = 0; d < depth; d++) {
    const node = level.find((n) => n.value === path[d])
    if (!node?.children) return []
    level = node.children
  }
  return level
}

/** How many levels a cascade shows under the chosen path (at most twelve). */
export function cascadeDepth(tree: readonly CascadeNode[], path: readonly string[]): number {
  let depth = 0
  while (cascadeLevel(tree, path, depth).length > 0 && depth < 12) depth++
  return depth
}

/** The path with `chosen` at `depth` and every deeper level cleared. */
export function cascadePick(path: readonly string[], depth: number, chosen: string): string[] {
  const next = path.slice(0, depth)
  next[depth] = chosen
  return next
}

// The keys the kit's keyboard paths listen for, read the same in every
// engine, and the keyboard paths several components share: a menu's
// arrows and Escape, a roving group's arrows, a modal's Tab trap and a
// slider's steps. WebKitGTK names Shift+Tab "Unidentified" (GTK's
// ISO_Left_Tab) and keeps its code "Tab": a trap that read the name alone
// let Shift+Tab leave a modal there. Framework-free.

/** Whether a key event is Tab, with Shift or without. */
export const isTab = (e: Pick<KeyboardEvent, "key" | "code">): boolean => e.key === "Tab" || e.code === "Tab"

/** What Tab stops on inside a trap. */
export const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** The elements Tab stops on inside `root`, in document order. */
export const focusablesIn = (root: ParentNode | undefined): HTMLElement[] => [
  ...(root?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
]

/** Rendered, so focus can land on it: neither it nor an ancestor inside the
 * scope is `display: none`, and it is not `visibility: hidden`. A control
 * hidden by CSS can never be a Tab endpoint, or Tab from the last visible
 * one would leave the scope. */
function rendered(el: HTMLElement, scope: HTMLElement): boolean {
  if (getComputedStyle(el).visibility === "hidden") return false
  for (let n: HTMLElement | null = el; n && n !== scope; n = n.parentElement)
    if (getComputedStyle(n).display === "none") return false
  return true
}

/** The elements Tab can land on inside a focus scope, in document order:
 * focusable, outside any `[hidden]` and `aria-hidden`, and rendered. */
export const reachableIn = (scope: HTMLElement): HTMLElement[] =>
  focusablesIn(scope).filter(
    (el) => !el.closest("[hidden]") && el.getAttribute("aria-hidden") !== "true" && rendered(el, scope),
  )

/** A focus scope's Tab: from its last element (or from outside it) Tab
 * wraps to the first, and Shift+Tab from its first (or from outside) to
 * the last. Other keys, or a scope with nothing to reach, pass. */
export function scopeTab(e: KeyboardEvent, scope: HTMLElement): void {
  if (!isTab(e)) return
  const items = reachableIn(scope)
  if (items.length === 0) return
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement as HTMLElement | null
  const inside = active instanceof HTMLElement && scope.contains(active)
  if (e.shiftKey) {
    if (!inside || active === first) {
      e.preventDefault()
      last.focus()
    }
  } else if (!inside || active === last) {
    e.preventDefault()
    first.focus()
  }
}

/** The index `dir` steps from `at` among `n`, wrapping; from none (-1), the
 * first going on and the last going back. */
export const stepIndex = (at: number, dir: number, n: number): number =>
  at === -1 ? (dir > 0 ? 0 : n - 1) : (at + dir + n) % n

/** Move focus `dir` steps along `items` (those still in the page), wrapping;
 * from outside them, to the first going on and the last going back. */
export function moveFocus(items: readonly (HTMLElement | null | undefined)[], dir: number): void {
  const els = items.filter((el): el is HTMLElement => !!el && el.isConnected)
  if (!els.length) return
  els[stepIndex(els.indexOf(document.activeElement as HTMLElement), dir, els.length)]?.focus()
}

/** An open menu's keys: Escape closes it (and stops there), ArrowDown and
 * ArrowUp walk its items. */
export function menuKeys(
  e: KeyboardEvent,
  items: readonly (HTMLElement | null | undefined)[],
  close: () => void,
): void {
  if (e.key === "Escape") {
    e.stopPropagation()
    close()
  } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault()
    moveFocus(items, e.key === "ArrowDown" ? 1 : -1)
  }
}

/** A modal's keys: Escape closes it (and stops there); Tab never leaves
 * `items`, wrapping from the last to the first and, with Shift, back, and
 * held where there is nothing to focus. */
export function trapKeys(e: KeyboardEvent, items: readonly HTMLElement[], close: () => void): void {
  if (e.key === "Escape") {
    e.stopPropagation()
    close()
    return
  }
  if (!isTab(e)) return
  if (!items.length) return e.preventDefault()
  const first = items[0]
  const last = items[items.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

/** The option `dir` steps from `from` that is not disabled, wrapping, or -1
 * when every one is. */
export function nextEnabled(options: readonly { disabled?: boolean }[], from: number, dir: number): number {
  const n = options.length
  let i = from
  for (let step = 0; step < n; step++) {
    i = (i + dir + n) % n
    if (!options[i].disabled) return i
  }
  return -1
}

/** A roving group's arrows (Down and Right on, Up and Left back): the
 * enabled option the arrow reaches from `from`, or -1 for any other key
 * or none to reach. An arrow's default is prevented. */
export function rovingKeys(e: KeyboardEvent, options: readonly { disabled?: boolean }[], from: number): number {
  const dir =
    e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0
  if (!dir) return -1
  e.preventDefault()
  return nextEnabled(options, from, dir)
}

/** A tablist's keys: the position among its `count` enabled tabs an
 * arrow along it (wrapping), Home or End asks for from `pos`, or null for
 * any other key. */
export function tabKeys(key: string, pos: number, count: number, vertical: boolean): number | null {
  if (key === (vertical ? "ArrowDown" : "ArrowRight")) return (pos + 1) % count
  if (key === (vertical ? "ArrowUp" : "ArrowLeft")) return (pos - 1 + count) % count
  if (key === "Home") return 0
  if (key === "End") return count - 1
  return null
}

/** A toolbar's keys: the index among its `n` buttons that ArrowRight or
 * ArrowLeft (wrapping), Home or End asks for from `i`, or null for any
 * other key. */
export function toolbarKeys(key: string, i: number, n: number): number | null {
  if (key === "ArrowRight") return (i + 1 + n) % n
  if (key === "ArrowLeft") return (i - 1 + n) % n
  if (key === "Home") return 0
  if (key === "End") return n - 1
  return null
}

/** A slider's keys: the value an arrow (a step), PageUp or PageDown (ten)
 * or Home and End (the bounds) asks for, unclamped, or null for any other
 * key. A key that asks is the slider's: its default is prevented. */
export function sliderKeys(
  e: KeyboardEvent,
  s: { value: number; step: number; min: number; max: number },
): number | null {
  const big = s.step * 10
  let next: number | null = null
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = s.value - s.step
  else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = s.value + s.step
  else if (e.key === "PageDown") next = s.value - big
  else if (e.key === "PageUp") next = s.value + big
  else if (e.key === "Home") next = s.min
  else if (e.key === "End") next = s.max
  if (next !== null) e.preventDefault()
  return next
}

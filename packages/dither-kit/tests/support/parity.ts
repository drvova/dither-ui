// A Svelte component mounted the way the specs mount it (its props, a prop
// changed later as a parent would, children as text, optionally inside a
// DitherScreen), what it painted read as markup or as canvas bytes, and the
// reference each comparison holds it to: the kit's Solid layer's output on
// the same scenario, recorded while that layer stood beside it
// (`tests/svelte/reference/`).
import { cleanup, render } from "@testing-library/svelte"
import { createRawSnippet, type Component } from "svelte"
import { existsSync, readFileSync } from "node:fs"
import { basename, dirname, join } from "node:path"
import { expect } from "vitest"
import type { ScreenKind } from "../../src/engine/pixel.ts"
import Screened from "./Screened.svelte"

export type Props = Record<string, unknown>

/** What a spec mounts: its props, and children as text (wrapped in one
 * `<span>`, the shape the reference was recorded with). */
export type Mount = { props?: Props; children?: string; screen?: ScreenKind }

export type Mounted = {
  /** The element the layer rendered into. */
  container: HTMLElement
  /** Sets some props, as a parent would, and lets it settle. */
  set(next: Props): Promise<void>
}

export type Layer = {
  mount(m: Mount): Promise<Mounted>
  done(): void
}

function span(text: string): HTMLSpanElement {
  const el = document.createElement("span")
  el.textContent = text
  return el
}

export function svelteLayer(Comp: Component<Props>): Layer {
  return {
    async mount({ props = {}, children, screen }) {
      const kids =
        children === undefined ? {} : { children: createRawSnippet(() => ({ render: () => span(children).outerHTML })) }
      let current = { ...props, ...kids }
      const view = screen
        ? render(Screened as Component<Props>, { screen, of: Comp, ...current })
        : render(Comp, current)
      await Promise.resolve()
      return {
        container: view.container as HTMLElement,
        async set(next) {
          current = { ...current, ...next }
          await view.rerender(screen ? { screen, of: Comp, ...current } : current)
        },
      }
    },
    done: cleanup,
  }
}

/** An element's markup as a reader's browser holds it: no framework's
 * comment anchors, no empty `class`/`style`, a style as the browser
 * serialises it, attributes in name order. */
export function markup(el: Element): string {
  const clone = el.cloneNode(true) as Element
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.COMMENT_NODE) child.remove()
      else if (child.nodeType === Node.ELEMENT_NODE) {
        const e = child as Element
        // a style as the browser reads it back, however it was written
        const style = (e as HTMLElement).style?.cssText
        const attrs = [...e.attributes].map((a) => [a.name, a.name === "style" ? (style ?? a.value) : a.value] as const)
        for (const [name] of attrs) e.removeAttribute(name)
        for (const [name, value] of attrs.sort(([a], [b]) => a.localeCompare(b)))
          if (!((name === "class" || name === "style") && value.trim() === "")) e.setAttribute(name, value)
        walk(e)
      }
    }
  }
  walk(clone)
  clone.normalize()
  return clone.innerHTML
}

/** A short fingerprint of bytes a canvas was handed. */
export function digest(bytes: Uint8ClampedArray | undefined): string {
  if (!bytes) return "none"
  let h = 0x811c9dc5
  for (const b of bytes) h = Math.imul(h ^ b, 0x01000193)
  return `${bytes.length}/${(h >>> 0).toString(36)}`
}

/** The recorded references of the spec files this worker read: file -> key -> value. */
const loaded = new Map<string, Record<string, unknown>>()
const calls = new Map<string, number>()

/** A spec's references: `tests/svelte/reference/<spec>.json`. */
const fixtureOf = (testPath: string) =>
  join(dirname(testPath), "reference", `${basename(testPath).replace(/\.spec\.ts$/, "")}.json`)

/** The reference the current test's next comparison holds the Svelte layer
 * to: what the kit's Solid layer showed on the same scenario, recorded
 * while both layers ran and the Svelte layer was asserted equal to it.
 * Keyed by the test's full name, then `#n` for its n-th comparison. */
export function reference<T>(): T {
  const { currentTestName, testPath } = expect.getState()
  const name = currentTestName!
  const n = (calls.get(name) ?? 0) + 1
  calls.set(name, n)
  const key = n === 1 ? name : `${name} #${n}`
  const file = fixtureOf(testPath!)
  if (!loaded.has(file)) loaded.set(file, existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {})
  const table = loaded.get(file)!
  if (!(key in table)) throw new Error(`no reference recorded for ${key} in ${file}`)
  return table[key] as T
}

const runOn = async <T>(layer: Layer, body: (layer: Layer) => Promise<T>): Promise<T> => {
  try {
    return await body(layer)
  } finally {
    layer.done()
  }
}

/** Runs `body` against the layer, unmounting after, and returns the
 * recorded reference beside what it saw: a spec expects the two equal. */
export async function both<T>(layer: Layer, body: (layer: Layer) => Promise<T>): Promise<[T, T]> {
  const want = reference<T>()
  return [want, await runOn(layer, body)]
}

// The two layers mounted the same way, for the specs that hold a Svelte
// component to its Solid twin: the same props (a prop changed later is
// changed in both as each framework hands props on), the same children,
// optionally inside a DitherScreen; and what each painted, as markup or as
// canvas bytes, to compare.
import { cleanup as cleanupSolid, render as renderSolid } from "@solidjs/testing-library"
import { cleanup, render } from "@testing-library/svelte"
import { createComponent, createSignal, type Component as SolidComponent, type JSX } from "solid-js"
import { createRawSnippet, type Component } from "svelte"
import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import SolidScreen from "@dither-ui/kit/solid/DitherScreen.tsx"
import Screened from "./Screened.svelte"

export type Props = Record<string, unknown>

/** What a spec mounts: its props, and children as text (each layer wraps
 * it in one `<span>`, the one shape both can take). */
export type Mount = { props?: Props; children?: string; screen?: ScreenKind }

export type Mounted = {
  /** The element the layer rendered into. */
  container: HTMLElement
  /** Sets some props, as the layer's own parent would, and lets it settle. */
  set(next: Props): Promise<void>
}

export type Layer = {
  name: "solid" | "svelte"
  /** `keys`: every prop the spec will set, now or later. */
  mount(m: Mount, keys?: string[]): Promise<Mounted>
  done(): void
}

function span(text: string): HTMLSpanElement {
  const el = document.createElement("span")
  el.textContent = text
  return el
}

export function solidLayer(Comp: SolidComponent<Props>): Layer {
  return {
    name: "solid",
    async mount({ props = {}, children, screen }, keys = Object.keys(props)) {
      const [get, set] = createSignal(props)
      // Solid's props: a getter a prop, as its compiler hands them on (a
      // Proxy would be copied as values by mergeProps).
      const reactive: Props = {}
      for (const key of new Set([...Object.keys(props), ...keys]))
        Object.defineProperty(reactive, key, { enumerable: true, get: () => get()[key] })
      if (children !== undefined)
        Object.defineProperty(reactive, "children", { enumerable: true, get: () => span(children) })
      const view = renderSolid(() =>
        screen
          ? createComponent(SolidScreen, {
              screen,
              get children() {
                return createComponent(Comp, reactive) as JSX.Element
              },
            })
          : (createComponent(Comp, reactive) as JSX.Element),
      )
      await Promise.resolve()
      return {
        container: view.container as HTMLElement,
        async set(next) {
          set({ ...get(), ...next })
          await Promise.resolve()
        },
      }
    },
    done: cleanupSolid,
  }
}

export function svelteLayer(Comp: Component<Props>): Layer {
  return {
    name: "svelte",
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

/** Both layers of a component, Solid first. */
export const layers = (solid: SolidComponent<Props>, svelte: Component<Props>): [Layer, Layer] => [
  solidLayer(solid),
  svelteLayer(svelte),
]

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

/** Runs `body` against each layer in turn, unmounting between, and returns
 * what each saw: a spec expects the two to be equal. */
export async function both<T>(pair: [Layer, Layer], body: (layer: Layer) => Promise<T>): Promise<[T, T]> {
  const out: T[] = []
  for (const layer of pair) {
    try {
      out.push(await body(layer))
    } finally {
      layer.done()
    }
  }
  return out as [T, T]
}

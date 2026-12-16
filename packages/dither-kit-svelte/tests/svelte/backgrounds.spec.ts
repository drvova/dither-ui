// Every generative background of the Svelte layer against its Solid twin:
// the same props, mounted in a browser of their own, frame for frame, must
// upload the same bytes, live, held, paused, reprinted on a new prop under
// a held frame, printed through a screen; and a precompiled image stands in
// for the canvas in both.
import { cleanup as cleanupSolid, render as renderSolid } from "@solidjs/testing-library"
import { cleanup, render } from "@testing-library/svelte"
import { createComponent, createSignal, type Component as SolidComponent } from "solid-js"
import type { Component } from "svelte"
import { afterEach, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import SolidScreen from "@dither-ui/kit/solid/DitherScreen.tsx"
import * as svelteLayer from "../../src/index"
import Screened from "./Screened.svelte"

const SOLID = import.meta.glob<{
  default: SolidComponent<Record<string, unknown>>
}>("../../../dither-kit/src/solid/*.tsx")
const SVELTE = import.meta.glob<{
  default: Component<Record<string, unknown>>
}>("../../src/backgrounds/*.svelte")
const NAMES = Object.keys(SVELTE)
  .map((path) => path.match(/(\w+)\.svelte$/)![1])
  .filter((name) => name !== "Background")

type Props = Record<string, unknown>
/** A frame at `at` ms, after setting `set` and moving the pointer to `move` (css px over a 100x50 canvas). */
type Step = { at: number; set?: Props; move?: [number, number] }
type Layer = {
  /** Mounts with `props`; `keys` are every prop the scenario will set. */
  mount(props: Props, keys: string[], screen?: ScreenKind): Promise<{ set(next: Props): Promise<void> }>
  done(): void
}

/** The frames a scenario steps, and what each layer uploaded at each. */
async function run(layer: Layer, props: Props, steps: Step[], screen?: ScreenKind): Promise<string[]> {
  const w = world()
  // The loop starts a stop-motion run on performance.now() and steps it on
  // the frames' stamps, one time base in a browser: held still here, so a
  // run's frames fall on the same boundaries in both layers.
  vi.spyOn(performance, "now").mockReturnValue(0)
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 50))
  try {
    const keys = [...new Set([...Object.keys(props), ...steps.flatMap((s) => Object.keys(s.set ?? {}))])]
    const mounted = await layer.mount(props, keys, screen)
    await Promise.resolve()
    w.show()
    const out: string[] = []
    for (const step of steps) {
      if (step.set) await mounted.set(step.set)
      if (step.move)
        dispatchEvent(
          new MouseEvent("pointermove", {
            clientX: step.move[0],
            clientY: step.move[1],
          }),
        )
      await w.frame(step.at)
      await Promise.resolve()
      const canvas = document.querySelector("canvas")
      out.push(canvas ? `${canvas.width}x${canvas.height}:${digest(w.shown(canvas).data)}` : "no canvas")
    }
    return out
  } finally {
    layer.done()
    w.restore()
    vi.restoreAllMocks()
  }
}

function digest(bytes: Uint8ClampedArray | undefined): string {
  if (!bytes) return "none"
  let h = 0x811c9dc5
  for (const b of bytes) h = Math.imul(h ^ b, 0x01000193)
  return `${bytes.length}/${(h >>> 0).toString(36)}`
}

function solidLayer(Comp: SolidComponent<Props>): Layer {
  return {
    async mount(props, keys, screen) {
      const [get, set] = createSignal(props)
      // Solid's props: a getter a prop, as its compiler hands them on.
      const reactive: Props = {}
      for (const key of keys)
        Object.defineProperty(reactive, key, {
          enumerable: true,
          get: () => get()[key],
        })
      renderSolid(() =>
        screen
          ? createComponent(SolidScreen, {
              screen,
              get children() {
                return createComponent(Comp, reactive)
              },
            })
          : createComponent(Comp, reactive),
      )
      return {
        async set(next) {
          set({ ...get(), ...next })
          await Promise.resolve()
        },
      }
    },
    done: cleanupSolid,
  }
}

function svelteLayerOf(Comp: Component<Props>): Layer {
  return {
    async mount(props, _keys, screen) {
      let current = props
      const view = screen ? render(Screened as Component<Props>, { screen, of: Comp, ...props }) : render(Comp, props)
      return {
        async set(next) {
          current = { ...current, ...next }
          await view.rerender(screen ? { screen, of: Comp, ...current } : current)
        },
      }
    },
    done: cleanup,
  }
}

afterEach(() => {
  cleanup()
  cleanupSolid()
})

const SCENARIOS: {
  name: string
  props: Props
  steps: Step[]
  screen?: ScreenKind
}[] = [
  {
    name: "live, frame for frame",
    props: {},
    steps: [{ at: 100 }, { at: 200 }, { at: 350 }, { at: 900 }],
  },
  { name: "seeded", props: { seed: 11 }, steps: [{ at: 100 }, { at: 400 }] },
  {
    name: "a held frame, reprinted on a new prop",
    props: { renderMode: "static", seed: 3 },
    steps: [{ at: 100 }, { at: 200, set: { opacity: 0.4, speed: 2 } }, { at: 300, set: { seed: 4 } }],
  },
  {
    name: "paused, then let go",
    props: { paused: true },
    steps: [{ at: 100 }, { at: 200 }, { at: 300, set: { paused: false } }, { at: 400 }],
  },
  {
    name: "through a dot screen",
    props: { renderMode: "static" },
    steps: [{ at: 100 }],
    screen: "dot",
  },
  {
    name: "under a moving pointer",
    props: {},
    steps: [{ at: 100 }, { at: 200, move: [30, 10] }, { at: 300, move: [80, 40] }, { at: 400 }, { at: 500 }],
  },
  {
    name: "not following the pointer",
    props: { mouseInteraction: false, mouseReact: false },
    steps: [{ at: 100, move: [30, 10] }, { at: 200, set: { mouseInteraction: true, mouseReact: true } }, { at: 300 }],
  },
  {
    name: "stop-motion",
    props: { frameRate: 4 },
    steps: [{ at: 100 }, { at: 180 }, { at: 400 }],
  },
]

describe.each(NAMES)("%s, Svelte against Solid", (name) => {
  it.each(SCENARIOS)("$name", async ({ props, steps, screen }) => {
    const Solid = (await SOLID[`../../../dither-kit/src/solid/${name}.tsx`]()).default
    const Svelte = (await SVELTE[`../../src/backgrounds/${name}.svelte`]()).default
    const want = await run(solidLayer(Solid), props, steps, screen)
    const got = await run(svelteLayerOf(Svelte), props, steps, screen)
    expect(want.some((frame) => frame.includes("/"))).toBe(true)
    expect(got).toEqual(want)
  })

  it("shows a precompiled image in place of the canvas", () => {
    const Svelte = (svelteLayer as unknown as Record<string, Component<Props>>)[name]
    const { container } = render(Svelte, {
      precompiled: "data:image/png;base64,AAAA",
      mixBlendMode: "screen",
    })
    expect(container.querySelector("canvas")).toBeNull()
    const img = container.querySelector("img")!
    expect(img.getAttribute("src")).toBe("data:image/png;base64,AAAA")
    expect(img.style.mixBlendMode).toBe("screen")
  })
})

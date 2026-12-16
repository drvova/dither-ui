// Every generative background of the Svelte layer against its Solid twin:
// the same props, mounted in a browser of their own, frame for frame, must
// upload the same bytes, live, held, paused, reprinted on a new prop under
// a held frame, printed through a screen; and a precompiled image stands in
// for the canvas in both.
import { cleanup } from "@testing-library/svelte"
import type { Component as SolidComponent } from "solid-js"
import type { Component } from "svelte"
import { afterEach, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import {
  both,
  digest,
  layers,
  markup,
  solidLayer,
  svelteLayer as svelteLayerOf,
  type Layer,
  type Props,
} from "../support/parity"

const SOLID = import.meta.glob<{
  default: SolidComponent<Record<string, unknown>>
}>("../../../dither-kit/src/solid/*.tsx")
const SVELTE = import.meta.glob<{
  default: Component<Record<string, unknown>>
}>("../../src/backgrounds/*.svelte")
const NAMES = Object.keys(SVELTE)
  .map((path) => path.match(/(\w+)\.svelte$/)![1])
  // the spec binding itself, and the trail, which prints only under a hand (its own case below)
  .filter((name) => name !== "Background" && name !== "HeatTrail")

/** A frame at `at` ms, after setting `set` and moving the pointer to `move` (css px over a 100x50 canvas). */
type Step = { at: number; set?: Props; move?: [number, number] }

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
    const mounted = await layer.mount({ props, screen }, keys)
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

afterEach(cleanup)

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

  it("shows a precompiled image in place of the canvas, as its Solid twin", async () => {
    const Solid = (await SOLID[`../../../dither-kit/src/solid/${name}.tsx`]()).default
    const Svelte = (await SVELTE[`../../src/backgrounds/${name}.svelte`]()).default
    const props = { precompiled: "data:image/png;base64,AAAA", mixBlendMode: "screen" }
    const [want, got] = await both(layers(Solid, Svelte), async (layer) =>
      markup((await layer.mount({ props })).container),
    )
    expect(got).toBe(want)
    expect(got).toContain('src="data:image/png;base64,AAAA"')
    expect(got).not.toContain("<canvas")
  })
})

describe("HeatTrail, Svelte against Solid", () => {
  it("prints under a hand and cools to nothing, frame for frame", async () => {
    const Solid = (await SOLID["../../../dither-kit/src/solid/HeatTrail.tsx"]()).default
    const Svelte = (await SVELTE["../../src/backgrounds/HeatTrail.svelte"]()).default
    const steps: Step[] = [
      { at: 100, move: [20, 20] },
      { at: 150, move: [40, 25] },
      { at: 200, move: [70, 30] },
      { at: 400 },
      { at: 900 },
      { at: 2500 },
    ]
    const want = await run(solidLayer(Solid), { cool: 0.5, seed: 2 }, steps)
    const got = await run(svelteLayerOf(Svelte), { cool: 0.5, seed: 2 }, steps)
    expect(want.some((frame) => frame.includes("/"))).toBe(true)
    expect(got).toEqual(want)
  })
})

// DitherWorld in the Svelte layer against its Solid twin: the same model and
// props print the same bytes frame for frame on the CPU engine (the
// byte-exact one), render the same markup, orbit the same under the keys,
// and say the same when the GPU engine cannot run (no WebGL here). The
// Threlte engine itself is held to the engine's WebGL pass in a browser
// (see the package's AGENTS.md).
import { fireEvent } from "@testing-library/svelte"
import { afterEach, describe, expect, it, vi } from "vitest"
import { world as browser } from "@dither-ui/kit/testing/world.ts"
import SolidWorld from "@dither-ui/kit/solid/DitherWorld.tsx"
import DitherWorld from "../../src/world/DitherWorld.svelte"
import { digest, layers, markup, type Layer, type Props } from "../support/parity"

type Step = { at: number; set?: Props; key?: string }

const pair = () => layers(SolidWorld as never, DitherWorld as never)

/** What each frame uploaded, and the markup at the end. */
async function run(layer: Layer, props: Props, steps: Step[]): Promise<string[]> {
  const w = browser()
  // The world's 2D context, and no WebGL: a WebGL context is null, as on a
  // machine without one.
  const twoD = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    return kind.startsWith("webgl") ? null : twoD.call(this, kind as "2d", ...(rest as []))
  } as typeof twoD
  vi.spyOn(performance, "now").mockReturnValue(0)
  try {
    const keys = [...new Set([...Object.keys(props), ...steps.flatMap((s) => Object.keys(s.set ?? {}))])]
    const m = await layer.mount({ props }, keys)
    w.show()
    const out: string[] = []
    for (const step of steps) {
      if (step.set) await m.set(step.set)
      if (step.key) fireEvent.keyDown(m.container.querySelector("[role=img]")!, { key: step.key })
      await w.frame(step.at)
      await Promise.resolve()
      const canvas = m.container.querySelector("canvas")
      out.push(canvas ? `${canvas.width}x${canvas.height}:${digest(w.shown(canvas).data)}` : "no canvas")
    }
    out.push(markup(m.container))
    return out
  } finally {
    layer.done()
    w.restore()
    vi.restoreAllMocks()
  }
}

afterEach(() => vi.restoreAllMocks())

const OBJ = `v -1 -1 0\nv 1 -1 0\nv 0 1 0\nv 0 0 1\nf 1 2 3\nf 1 2 4\nf 2 3 4\nf 3 1 4\n`

const CASES: { name: string; props: Props; steps: Step[] }[] = [
  { name: "the sample world, live", props: { engine: "cpu" }, steps: [{ at: 100 }, { at: 200 }, { at: 600 }] },
  { name: "seeded, held still", props: { engine: "cpu", seed: 5, renderMode: "static" }, steps: [{ at: 100 }] },
  {
    name: "a ramp, wire and grain",
    props: { engine: "cpu", colors: ["#101214", "#2f6fd0", "#e4e1d8"], wire: true, grain: 0.6, seed: 2 },
    steps: [{ at: 100 }, { at: 300 }],
  },
  {
    name: "an inline model, posed",
    props: { engine: "cpu", source: OBJ, yaw: 40, pitch: 10, zoom: 1.2, autoRotate: 0 },
    steps: [{ at: 100 }],
  },
  {
    name: "orbited by the keys",
    props: { engine: "cpu", autoRotate: 0, renderMode: "static" },
    steps: [{ at: 100 }, { at: 200, key: "ArrowLeft" }, { at: 300, key: "ArrowUp" }, { at: 400, key: "Home" }],
  },
  {
    name: "a prop changed under a held frame",
    props: { engine: "cpu", renderMode: "static", color: "blue" },
    steps: [{ at: 100 }, { at: 200, set: { color: "orange", shade: 0.5 } }],
  },
  {
    name: "built halfway, scattered",
    props: { engine: "cpu", build: 0.5, scatter: 0.3, seed: 4 },
    steps: [{ at: 100 }, { at: 400 }],
  },
  { name: "a glow", props: { engine: "cpu", bloom: "low", renderMode: "static" }, steps: [{ at: 100 }] },
  {
    name: "paused",
    props: { engine: "cpu", paused: true },
    steps: [{ at: 100 }, { at: 300, set: { paused: false } }, { at: 400 }],
  },
  { name: "the GPU engine with no WebGL", props: { engine: "gpu", renderMode: "static" }, steps: [{ at: 100 }] },
  { name: "not interactive", props: { engine: "cpu", interactive: false, label: "A cube" }, steps: [{ at: 100 }] },
]

describe("DitherWorld, Svelte against Solid", () => {
  it.each(CASES)("$name", async ({ props, steps }) => {
    const [solid, svelte] = pair()
    const want = await run(solid, props, steps)
    const got = await run(svelte, props, steps)
    expect(want.slice(0, -1).some((frame) => frame.includes("/"))).toBe(true)
    expect(got).toEqual(want)
  })

  it("says the GPU engine cannot run here, as its twin does", async () => {
    const [solid, svelte] = pair()
    const [want, got] = [
      await run(solid, { engine: "gpu" }, [{ at: 100 }]),
      await run(svelte, { engine: "gpu" }, [{ at: 100 }]),
    ]
    expect(got.at(-1)).toBe(want.at(-1))
    expect(got.at(-1)).toContain("WebGL is not available")
  })

  it("hands its ref the surface", async () => {
    const ref = vi.fn()
    const [, svelte] = pair()
    await run(svelte, { engine: "cpu", ref }, [{ at: 100 }])
    expect(ref).toHaveBeenCalledTimes(1)
    expect(ref.mock.calls[0]![0].surface).toBeTruthy()
  })
})

// DitherShader in the Svelte layer against its Solid twin: with no WebGL it
// says so and prints the same blank raster; on a GL (the kit's fake driver,
// which compiles in the background) it compiles, hands the same uniforms at
// the same clock (iTime, iMouse, iColor, iSeed), dithers the same readback
// and paints the same bytes, frame for frame and at a directed moment; its
// source comes inline, from the seed's sample or a file, and its ref is its
// surface.
import { fireEvent } from "@testing-library/svelte"
import { flushSync } from "svelte"
import { afterEach, describe, expect, it, vi } from "vitest"
import { release, seek } from "@dither-ui/kit/engine/clock.ts"
import { shaderNote } from "@dither-ui/kit/engine/shader-pass.ts"
import { fakeGl } from "@dither-ui/kit/testing/fake-gl.ts"
import { world as browser } from "@dither-ui/kit/testing/world.ts"
import SolidShader from "@dither-ui/kit/solid/DitherShader.tsx"
import DitherShader from "../../src/shader/DitherShader.svelte"
import type { DitherShaderApi } from "../../src/shader/props"
import { both, digest, layers, markup, type Layer, type Mounted, type Props } from "../support/parity"

const pair = () => layers(SolidShader as never, DitherShader as never)

const SOURCE = "void mainImage(out vec4 o, in vec2 c) { o = vec4(c / iResolution.xy, 0.5, 1.0); }"

/** Lets both frameworks run what a change queued. */
async function settle() {
  for (let i = 0; i < 6; i++) await Promise.resolve()
  flushSync()
  for (let i = 0; i < 6; i++) await Promise.resolve()
}

type Gpu = "none" | "fake"
type Step = { at: number; set?: Props; act?: (root: HTMLElement) => void }

/** What a run saw: each frame's upload and status, every uniform handed
 * the GL (iDate, the wall clock, left out), and the markup at the end. */
type Seen = { frames: string[]; uniforms: string[]; html: string }

/** A GL that logs the uniforms it is handed, by name. */
function loggingGl(uniforms: string[]) {
  const fake = fakeGl()
  fake.finish()
  const gl = new Proxy(fake.gl as object, {
    get(target, key: string) {
      if (key === "getUniformLocation") return (_p: unknown, name: string) => ({ name })
      if (key.startsWith("uniform"))
        return (loc: { name: string }, ...args: unknown[]) => {
          if (loc.name !== "iDate") uniforms.push(`${loc.name} ${key} ${args.map(String).join(",")}`)
        }
      return Reflect.get(target, key)
    },
  })
  return { fake, gl }
}

/** Mounts a layer on `gpu`, runs `steps` and reports what it saw. */
async function run(layer: Layer, gpu: Gpu, props: Props, steps: Step[], keys: string[] = []): Promise<Seen> {
  const w = browser()
  const uniforms: string[] = []
  const { gl } = loggingGl(uniforms)
  const twoD = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    if (kind.startsWith("webgl")) return gpu === "fake" ? gl : null
    return twoD.call(this, kind as "2d", ...(rest as []))
  } as typeof twoD
  vi.spyOn(performance, "now").mockReturnValue(0)
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 120, 60))
  Element.prototype.setPointerCapture = () => {}
  try {
    const all = [...new Set([...Object.keys(props), ...steps.flatMap((s) => Object.keys(s.set ?? {})), ...keys])]
    const m: Mounted = await layer.mount({ props }, all)
    w.show()
    const frames: string[] = []
    for (const step of steps) {
      if (step.set) await m.set(step.set)
      step.act?.(m.container)
      await settle()
      await w.frame(step.at)
      await settle()
      const canvas = m.container.querySelector("canvas")!
      const state = m.container.querySelector("[data-state]")!.getAttribute("data-state")
      frames.push(`${state} ${canvas.width}x${canvas.height}:${digest(w.shown(canvas).data)}`)
    }
    return { frames, uniforms, html: markup(m.container) }
  } finally {
    layer.done()
    w.restore()
    HTMLCanvasElement.prototype.getContext = twoD
    vi.restoreAllMocks()
  }
}

afterEach(() => vi.restoreAllMocks())

const CASES: { name: string; gpu: Gpu; props: Props; steps: Step[] }[] = [
  { name: "no WebGL", gpu: "none", props: { source: SOURCE }, steps: [{ at: 100 }, { at: 200 }] },
  { name: "no WebGL, held still", gpu: "none", props: { renderMode: "static", label: "Rays" }, steps: [{ at: 100 }] },
  { name: "the seed's sample", gpu: "fake", props: { seed: 4 }, steps: [{ at: 100 }, { at: 200 }, { at: 300 }] },
  {
    name: "inline, sped up, a ramp",
    gpu: "fake",
    props: { source: SOURCE, speed: 2, colors: ["#101214", "#2f6fd0", "#e4e1d8"], cell: 4 },
    steps: [{ at: 100 }, { at: 250 }],
  },
  {
    name: "mono, posterized, shaded",
    gpu: "fake",
    props: { source: SOURCE, mono: true, color: "orange", levels: 3, dither: 0.5, shade: 0.2, class: "rounded" },
    steps: [{ at: 100 }, { at: 200 }],
  },
  { name: "paused", gpu: "fake", props: { source: SOURCE, paused: true }, steps: [{ at: 100 }, { at: 300 }] },
  {
    name: "a prop changed while it runs",
    gpu: "fake",
    props: { source: SOURCE, color: "blue" },
    steps: [{ at: 100 }, { at: 200, set: { color: "green", seed: 9 } }, { at: 300 }],
  },
  {
    name: "a new source",
    gpu: "fake",
    props: { source: SOURCE },
    steps: [{ at: 100 }, { at: 200, set: { source: "void main() { gl_FragColor = vec4(1.0); }" } }, { at: 300 }],
  },
  {
    name: "the pointer as iMouse",
    gpu: "fake",
    props: { source: SOURCE },
    steps: [
      { at: 100 },
      {
        at: 200,
        act: (root) => {
          const box = root.querySelector<HTMLElement>("[role=img]")!
          fireEvent.pointerDown(box, { button: 0, clientX: 30, clientY: 15, pointerId: 1 })
          fireEvent.pointerMove(box, { clientX: 90, clientY: 45, pointerId: 1 })
        },
      },
      { at: 300, act: (root) => fireEvent.pointerUp(root.querySelector("[role=img]")!, { pointerId: 1 }) },
    ],
  },
  {
    name: "not interactive",
    gpu: "fake",
    props: { source: SOURCE, interactive: false },
    steps: [
      { at: 100 },
      {
        at: 200,
        act: (root) =>
          fireEvent.pointerDown(root.querySelector("[role=img]")!, { button: 0, clientX: 30, clientY: 15 }),
      },
    ],
  },
  {
    name: "a channel bound",
    gpu: "fake",
    props: { source: SOURCE, channels: [document.createElement("canvas")] },
    steps: [{ at: 100 }, { at: 200 }],
  },
]

describe("DitherShader, Svelte against Solid", () => {
  it.each(CASES)("$name", async ({ gpu, props, steps }) => {
    const [want, got] = await both(pair(), (layer) => run(layer, gpu, props, steps))
    expect(got).toEqual(want)
    expect(want.frames.some((f) => f.includes("/"))).toBe(true)
    if (gpu === "fake") {
      expect(want.uniforms.some((u) => u.startsWith("iTime"))).toBe(true)
      expect(want.frames.at(-1)).toMatch(/^ready /)
    }
  })

  it("says WebGL is missing, as its twin does", async () => {
    const [want, got] = await both(pair(), (layer) => run(layer, "none", { source: SOURCE }, [{ at: 100 }]))
    expect(got.html).toBe(want.html)
    expect(got.html).toContain(shaderNote("unsupported", ""))
    expect(got.frames[0]).toMatch(/^unsupported /)
  })

  it("loads its file, and says when it cannot", async () => {
    const files: Record<string, string> = { "/ok.frag": SOURCE }
    // Set by hand: each run's browser lets go of every stubbed global.
    const real = globalThis.fetch
    globalThis.fetch = ((url: string) =>
      Promise.resolve(
        url in files
          ? { ok: true, status: 200, text: () => Promise.resolve(files[url]!) }
          : { ok: false, status: 404, text: () => Promise.resolve("") },
      )) as unknown as typeof fetch
    try {
      for (const src of ["/ok.frag", "/missing.frag"]) {
        const [want, got] = await both(pair(), (layer) => run(layer, "fake", { src }, [{ at: 100 }, { at: 200 }]))
        expect(got).toEqual(want)
        if (src === "/ok.frag") expect(got.frames.at(-1)).toMatch(/^ready /)
        else expect(got.html).toContain("could not load the shader")
      }
    } finally {
      globalThis.fetch = real
    }
  })

  it("hands its ref its surface, which paints a directed moment on a pull", async () => {
    const [want, got] = await both(pair(), async (layer) => {
      let api: DitherShaderApi | undefined
      const ref = vi.fn((a: DitherShaderApi) => (api = a))
      const seen = await run(layer, "fake", { source: SOURCE, speed: 0.5, ref }, [
        { at: 100 },
        {
          at: 200,
          act: () => {
            seek(1500)
            api!.surface.pull(1500)
            release()
          },
        },
      ])
      expect(ref).toHaveBeenCalledTimes(1)
      expect(typeof api!.surface.pull).toBe("function")
      return seen
    })
    expect(got).toEqual(want)
    expect(want.uniforms).toContain("iTime uniform1f 0.75")
  })
})

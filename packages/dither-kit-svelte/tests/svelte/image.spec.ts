// The Svelte layer's DitherImage: the Solid layer's cases, then both layers
// mounted on the same image and settings, which must upload the same bytes.
import { cleanup as cleanupSolid, render as renderSolid } from "@solidjs/testing-library"
import { cleanup, render } from "@testing-library/svelte"
import { createComponent } from "solid-js"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { DitherImageProps } from "../../src/index"
import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import SolidImage from "@dither-ui/kit/solid/DitherImage.tsx"
import SolidScreen from "@dither-ui/kit/solid/DitherScreen.tsx"
import DitherImage from "../../src/DitherImage.svelte"
import { world } from "@dither-ui/kit/testing/world.ts"
import ScreenedImage from "./ScreenedImage.svelte"

let w: ReturnType<typeof world>
/** Every frame put on a canvas, as bytes. */
let frames: { canvas: HTMLCanvasElement; bytes: Uint8ClampedArray }[] = []

/** A source image's pixels as the 2D context would read them back: noise
 * with every rounding edge in it, the same on every read. */
function pixels(width: number, height: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4)
  let s = 0x2545f491
  for (let i = 0; i < out.length; i++) {
    s ^= s << 13
    s >>>= 0
    s ^= s >>> 17
    s ^= s << 5
    s >>>= 0
    out[i] = (i & 3) === 3 ? 255 : s & 255
  }
  return out
}

/** A browser of the spec's own: the world's observers, a 2D context whose
 * readback is `pixels` and that keeps every frame put on it, and images
 * that load at once. */
function browser() {
  w = world()
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
    return {
      canvas: this,
      getImageData: (_x: number, _y: number, width: number, height: number) => ({
        width,
        height,
        data: pixels(width, height),
      }),
      putImageData: (image: ImageData) => {
        w.uploads.push(this)
        frames.push({ canvas: this, bytes: image.data.slice() })
      },
      drawImage() {},
    }
  } as unknown as typeof HTMLCanvasElement.prototype.getContext
  vi.stubGlobal(
    "Image",
    class {
      naturalWidth = 8
      naturalHeight = 8
      complete = true
      crossOrigin = ""
      onload: (() => void) | null = null
      #src = ""
      get src() {
        return this.#src
      }
      set src(value: string) {
        this.#src = value
        queueMicrotask(() => this.onload?.())
      }
    },
  )
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0,
    top: 0,
    width: 96,
    height: 40,
  } as DOMRect)
}
beforeEach(() => {
  frames = []
  browser()
})
afterEach(() => {
  cleanup()
  cleanupSolid()
  w.restore()
  vi.restoreAllMocks()
})

const settle = async () => {
  for (let i = 0; i < 4; i++) await Promise.resolve()
}

describe("DitherImage (Svelte)", () => {
  it("is an image named by its alt, and paints its source once in view", async () => {
    const { getByRole } = render(DitherImage, { src: "/faces.webp", alt: "A row of faces" })
    const frame = getByRole("img", { name: "A row of faces" })
    await settle()
    expect(w.uploads).toEqual([])
    w.show()
    await settle()
    expect(w.uploads).toContain(frame.querySelector("canvas"))
  })

  it("hides from readers without an alt", () => {
    const { container } = render(DitherImage, { src: "/faces.webp" })
    const frame = container.firstElementChild!
    expect(frame.getAttribute("aria-hidden")).toBe("true")
    expect(frame.hasAttribute("role")).toBe(false)
  })

  it("shows a precompiled image in place of the canvas, and paints nothing", async () => {
    const { container } = render(DitherImage, {
      src: "/faces.webp",
      alt: "Faces",
      precompiled: "data:image/png;base64,AAAA",
    })
    await settle()
    w.show()
    await settle()
    expect(container.querySelector("canvas")).toBeNull()
    expect(container.querySelector("img")?.getAttribute("src")).toBe("data:image/png;base64,AAAA")
    expect(w.uploads).toEqual([])
  })

  it("repaints on new settings, and restarts on a new source", async () => {
    const { rerender } = render(DitherImage, { src: "/a.webp", cell: 3 })
    await settle()
    w.show()
    await settle()
    const painted = frames.length
    expect(painted).toBe(1)
    await rerender({ src: "/a.webp", cell: 4 })
    await settle()
    expect(frames.length).toBe(painted + 1)
    expect(frames.at(-1)!.canvas.width).toBe(24)
    // the new source's observer, apart from the disconnected one
    w.restore()
    browser()
    await rerender({ src: "/b.webp", cell: 4 })
    await settle()
    // a new source waits until the frame is in view again
    expect(frames.length).toBe(painted + 1)
    w.show()
    await settle()
    expect(frames.length).toBe(painted + 2)
  })
})

describe("DitherImage, Svelte against Solid", () => {
  const cases: (DitherImageProps & { screen?: ScreenKind })[] = [
    { src: "/faces.webp" },
    { src: "/faces.webp", cell: 2, fade: 24 },
    { src: "/faces.webp", seed: 7 },
    { src: "/faces.webp", seed: 90210, renderMode: "static" },
    { src: "/faces.webp", fade: 12, focusY: 0.2, maxCols: 20, screen: "dot" },
    { src: "/faces.webp", seed: 3, screen: "line" },
  ]
  /** The bytes a layer uploads for `props`, once in view. */
  async function printed(mount: () => void): Promise<Uint8ClampedArray> {
    // the world's observers outlive a disconnect: a fresh world a mount
    w.restore()
    vi.restoreAllMocks()
    browser()
    frames = []
    mount()
    await settle()
    w.show()
    await settle()
    expect(frames.length).toBe(1)
    return frames[0].bytes
  }

  it("uploads the same bytes for the same image and settings", async () => {
    for (const { screen, ...props } of cases) {
      const solid = await printed(() =>
        renderSolid(() =>
          screen
            ? createComponent(SolidScreen, {
                screen,
                get children() {
                  return createComponent(SolidImage, props)
                },
              })
            : createComponent(SolidImage, props),
        ),
      )
      cleanupSolid()
      const svelte = await printed(() =>
        screen ? render(ScreenedImage, { screen, ...props }) : render(DitherImage, props),
      )
      cleanup()
      expect(svelte.length).toBeGreaterThan(0)
      expect(svelte).toEqual(solid)
    }
  })
})

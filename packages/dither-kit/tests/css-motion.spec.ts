// The kit's UI motion is class names (the user's call): transitions and
// keyframes in the components' stylesheets, state set as an attribute or a
// class, and the kit clock holding the CSS when directed (engine/clock.ts).
// What still runs frames in JS is listed here, each with why: a canvas the
// dither is drawn on, a dithered mask, a pointer the product follows, a
// frame that moves nothing, or the one piece left for the user's decision.
// A component that drives its UI by animation frames, Element.animate, a
// cadence on the kit clock or an interval and is not listed fails.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "rstack/test"

const SVELTE = new URL("../src/svelte/", import.meta.url)
const ENGINE = new URL("../src/engine/", import.meta.url)

/** A frame loop, a Web Animation made in script, a cadence on the kit clock, an interval. */
const DRIVES = /requestAnimationFrame|\.animate\(|useKitTime\(|setInterval\(/

const STILL_JS: Record<string, string> = {
  // the dither is drawn on a canvas, frame by frame or once after layout
  "effects/Antigravity.svelte": "canvas: motes drawn on the kit clock",
  "effects/ClickSpark.svelte": "canvas: sparks drawn where the click lands",
  "primitives/DitherAccordion.svelte": "canvas: the rail painted once laid out",
  "primitives/DitherCollapsible.svelte": "canvas: the rail painted once laid out",
  "controls/Checkbox.svelte": "canvas",
  "controls/RadioGroup.svelte": "canvas",
  "controls/Slider.svelte": "canvas",
  "controls/Switch.svelte": "canvas",
  "surfaces/DitherGauge.svelte": "canvas: the band is printed to the needle as it settles",
  "surfaces/DitherMeter.svelte": "canvas",
  "navigation/DitherNavMenu.svelte": "canvas",
  "surfaces/DitherProgress.svelte": "canvas",
  "surfaces/DitherScope.svelte": "canvas",
  "surfaces/DitherSeparator.svelte": "canvas",
  "navigation/DitherSidebarItem.svelte": "canvas",
  "surfaces/DitherSkeleton.svelte": "canvas",
  "surfaces/DitherSpinner.svelte": "canvas",
  "surfaces/DitherTabs.svelte": "canvas: the marker painted (its slide is a CSS transition)",
  "overlays/DitherToaster.svelte": "canvas: the rail painted once laid out",
  "effects/GhostCursor.svelte": "canvas trail behind the pointer",
  "effects/ImageTrail.svelte": "canvas trail behind the pointer",
  "effects/PixelTrail.svelte": "canvas trail behind the pointer",
  "effects/SplashCursor.svelte": "canvas fluid under the pointer",
  "surfaces/ScrollProgress.svelte": "canvas: the dithered bar printed at the scroll",
  // no frames: the root's `animate` prop reads as `.animate(` (the charts print SVG, their motion CSS)
  "charts/runtime/chart-context.svelte.ts": "no frames: the `animate` prop",
  "charts/runtime/polar-context.svelte.ts": "no frames: the `animate` prop",
  "runtime/kit-time.svelte.ts": "the kit clock's moment for a canvas that changes on a cadence",
  // the dither over DOM, and the scene clock its painters read
  "surfaces/DitherReveal.svelte": "the wipe's dithered mask, a mask a moment",
  "surfaces/DitherStage.svelte": "the scene clock its painters and keyframed layers read",
  // the product is the pointer, followed
  "effects/BlobCursor.svelte": "pointer: blobs follow it",
  "text/TextCursor.svelte": "pointer: a trail of text follows it",
  "text/TextPressure.svelte": "pointer: the type weighs by its distance",
  "text/VariableProximity.svelte": "pointer: the type weighs by its distance",
  // a frame that moves nothing
  "controls/CodeInput.svelte": "a frame to put the caret back",
  "pickers/MentionInput.svelte": "a frame to put the caret back",
  "text/RelativeTime.svelte": "reads the time again each minute",
  "runtime/Presence.svelte": "one frame between a transition's from and to classes",
  // left for the user's decision: text riding an SVG curve is textPath's
  // startOffset, which CSS cannot animate
  "text/CurvedLoop.svelte": "decision: a curved marquee CSS cannot drive",
}

const files = (dir: URL, prefix = ""): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? files(new URL(`${e.name}/`, dir), `${prefix}${e.name}/`)
      : /\.(svelte|ts)$/.test(e.name)
        ? [`${prefix}${e.name}`]
        : [],
  )

const cssFiles = (dir: URL, prefix = ""): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? cssFiles(new URL(`${e.name}/`, dir), `${prefix}${e.name}/`)
      : e.name.endsWith(".css")
        ? [`${prefix}${e.name}`]
        : [],
  )

describe("the kit's UI motion", () => {
  it("is CSS: only the listed pieces run frames in JS", () => {
    const driving = files(SVELTE).filter((f) => DRIVES.test(readFileSync(new URL(f, SVELTE), "utf8")))
    expect(driving.filter((f) => !(f in STILL_JS))).toEqual([])
  })

  it("lists only files that stand", () => {
    expect(Object.keys(STILL_JS).filter((f) => !existsSync(new URL(f, SVELTE)))).toEqual([])
  })

  it("names every keyframe dk-*, so the kit clock holds it", () => {
    // every stylesheet of the kit, a component's or a family's (the charts' `chart.css`), in the
    // engine every layer shares or the Svelte layer's own
    const named = [SVELTE, ENGINE].flatMap((dir) =>
      cssFiles(dir).flatMap((f) =>
        [...readFileSync(new URL(f, dir), "utf8").matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]),
      ),
    )
    // the container's two are the docs' demo of a stylesheet that reads it
    expect(named.filter((n) => !/^dk-/.test(n!) && !/^dither-cq-/.test(n!))).toEqual([])
  })
})

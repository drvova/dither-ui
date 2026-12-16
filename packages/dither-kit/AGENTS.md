# dither-kit — the toolkit

## Purpose

Self-contained Svelte 5 component library: charts, buttons, avatars, gradients and
images rendered through one ordered-dither (Bayer 4x4) engine. Interactive
surfaces use canvas; deterministic surfaces can use the dependency-free RGBA
compiler and a packaged image URL. This package is the product, and its
`src/` the one folder a reader copies; the site (`packages/site/`) is its
showcase and editor. Paths here are from this package's root, and a
layer's folder (`engine/`, `svelte/`, `tailwind/`) is under `src/`; another
package's paths are from the repository's root.

## Ownership

- Owns every rendering primitive: palette seeds, Bayer matrix, bloom presets,
  step-timing primitives, the sequence timeline algebra, the clock director,
  the wipe engine (ordered-dither masks), the keyframe engine (container
  units), the score engine (a film's soundtrack from its cut),
  container-query scales, chart roots/contexts and the charts' SVG print,
  canvas painters, and the public component set.
- Consumers import ONLY what `package.json` `exports` declares: the Svelte
  layer's index (`@dither-ui/kit`, `src/svelte/index.ts`; a reader who copied
  `src/` aliases `@dither-kit` to its `svelte/`), the engine's public API
  where nothing renders (`@dither-ui/kit/engine`, `src/engine/api.ts`), and a
  single file by its name, extension included
  (`@dither-ui/kit/engine/<file>`, `@dither-ui/kit/svelte/<path>`,
  `@dither-ui/kit/tailwind/<file>`). `@dither-ui/kit/testing/<file>` is
  `tests/support/`: the fake browser the component specs of this package
  and of the site run in (`world.ts`: observers and frames a spec steps;
  `paint.ts`: a 2D canvas that remembers what it shows; `fake-gl.ts`: a
  WebGL whose driver compiles when told), never shipped (`files` is `src`).
- Depends on no package of this workspace (`tests/workspace.spec.ts` at
  the root). Peers: `svelte` 5, `d3-scale`, `d3-shape`, `clsx`,
  `tailwind-merge`, and `three` with `@threlte/core` for `DitherWorld`'s
  GPU engine (loaded only when a world first asks for the GPU).

## Layers

One kit, in folders under `src/`. File names are unique across the engine
and the runtime. Inside the kit every import is relative
(`../engine/pixel.ts`).

- `engine/` — every module that carries no class name and no framework:
  palette, pixel, raster, the painters and backgrounds' renderers, the
  charts' print (`chart-svg.ts`, the Charts contract below) and the chart
  family's types (`chart-types.ts`),
  timing, sequence, clock, wipe, keyframes, score, parsers and GL engines,
  `copy-text.ts`, `image.ts` (the dithered image's options, settings,
  paint and runtime, which the layer binds), `wasm.ts` (the
  door to the WebAssembly pixel routines, below), `theme.css`, `theme.ts` and `base.css` (the scoped
  box-model base the layer assumes), `tone.ts` and the stylesheet it
  writes, `tones.css` (the dither as class names), and every component's
  stylesheet (`<Name>.css`, `chart.css`, `fill-layers.css`: one copy the
  layer imports, never a copy in the layer). The rules a component follows
  are written here, never in its markup: the text family's formatters and
  motion (`text-format.ts`, `text-motion.ts`), the controls' paint and
  input rules (`control-paint.ts`, `control-input.ts`), the surfaces'
  paint (`surface-paint.ts`, `avatar.ts`, `console.ts`, `schedule.ts`,
  with `gauge.ts`, `scope.ts`, `keyframes.ts`' stage clock, `wipe.ts`'
  reveal timing), the charts' marks and spoken values (`chart-marks.ts`),
  the effects' arithmetic (`effect-motion.ts`, `gesture.ts`' pulls and
  swipes, `sequence.ts`' animation phase) and the keyboard paths
  (`keys.ts`: traps, focus scopes, roving groups, tablists, toolbars);
  `tests/shared-rules.spec.ts` holds them. It imports only `d3-*` and itself,
  never a framework or a styling layer (`tests/svelte-kit.spec.ts`).
  Behaviour lives here: where a
  runtime must follow a component's lifecycle, a core holds the behaviour
  (`surface-loop.ts`, the loop behind every generative surface;
  `visibility.ts`) and the layer's binding is a few lines over it
  (`src/svelte/runtime/`). A core touches nothing when made (a server render
  makes one per surface) and listens only between `mount` and `dispose`
  (`tests/surface-loop.spec.ts`). `api.ts` is the engine's public API,
  every framework-free name a consumer gets; the layer's index re-exports
  it whole and never lists the engine again.
- `tailwind/` — the Tailwind layer's framework-free modules, the `.ts`
  files that write Tailwind classes (`lib.ts`'s `cn`, `control.ts`'s
  `CONTROL` / `CONTROL_INVALID` / `CONTROL_BUTTON` / `POPOVER`), and
  `kit.css`, the standalone stylesheet's entry (its `@source` is
  `../svelte/`). It holds no component.
- `svelte/` — the components: one `.svelte` per component, in a folder a
  family (`backgrounds/`, `charts/`, `controls/`, `effects/`,
  `navigation/`, `overlays/`, `pickers/`, `primitives/`, `shader/`,
  `surfaces/`, `text/`, `typography/`, `world/`; `DitherImage` and
  `DitherScreen` at the top), each family with a `props.ts` holding its
  `<Name>Props` types (the engine's options through `Classed<Options>`,
  `runtime/props.ts`), all exported from `src/svelte/index.ts` (the public
  API; a props type from a `.ts` module, never a `.svelte` file's module
  script, which `tsc` reads as svelte's ambient module). It imports the
  engine (`../engine/`), the Tailwind layer's modules (`../tailwind/lib.ts`,
  `../tailwind/control.ts`, never a copy) and its runtime,
  `src/svelte/runtime/`: `surface.svelte.ts` (`useDitherBackground`, the
  surface loop bound to a component), `screen.svelte.ts` (the print
  screen as context: `provideScreen`, `useScreen`, `useDitherMatrix`,
  `useLabelMatrix`, `useVariantMatrix`, `DitherScreenProps`),
  `LabelFill.svelte` (a labelled fill's layers as tone classes, with
  `engine/fill-layers.css`), `visibility.svelte.ts` and `in-view.svelte.ts`
  (the loop gates: `useCanvasVisibility`, `useInviewLoop`),
  `kit-time.svelte.ts` (`useKitTime`: the kit clock's moment for a
  component that changes on a cadence; see the clock bullet),
  `field.svelte.ts` (`provideField`/`useField`: a field's ids and error
  for the control inside it), `toast.svelte.ts` (the toast store),
  `style.ts` (`styleOf`: a style object as a `style` attribute) and
  `Presence.svelte` (an element enters and leaves through six class names,
  `<name>-enter-from` / `-enter-active` / `-enter-to` and the three
  `-leave-*`, its child handed an attachment for the element that moves,
  so a transition is a plain stylesheet). The chart family's runtime is
  `svelte/charts/runtime/` (`chart-context.svelte.ts`,
  `common-context.ts`, `polar-context.svelte.ts`, `series-context.ts`,
  `dimensions.svelte.ts`, `PlotFrame.svelte`: every family's print at the
  margins, or the precompiled image, the bloom over it and its marks;
  `Cells.svelte`; `CartesianPlot.svelte`, `BarPlot.svelte`,
  `PiePlot.svelte`, `RadarPlot.svelte`; `layers.svelte.ts` and
  `ChartLayers.svelte`, which sort a chart root's children into its back,
  front and DOM layers and stack them in the root's one `<svg>`).
  Conventions: a component binds an engine core to its life and nothing
  more: props destructured from `$props()` with their defaults (each its
  own signal, so one changing re-runs only what reads it; the rest spread
  on the element so listeners and ARIA reach it), derived values
  `$derived`, the core mounted in `onMount` (its cleanup returned, so a
  server render runs none of it), handed new state in an `$effect`;
  elements are `bind:this` variables handed to the runtime as getters. A
  change is reported through an `on<Event>` callback prop (a two-way
  value is `modelValue` with `onUpdateModelValue`); content is
  `children`, a snippet taking its scope where the component hands one
  down, and a named region is a snippet prop of its name; what a
  component exposes goes to a `ref` callback, typed `<Name>Api`; an id is
  `$props.id()`, so a server render and the browser agree; a component's
  own stylesheet is the engine's `engine/<Name>.css`, its rules nested
  under a root hook class `dk-<name>` where a selector is not already the
  component's own; a component's own listener on an element that also
  takes the caller's runs beside it, and an overlay's keys stop at its
  portal. Each is exported under its index name (`DitherAurora`,
  `DitherRadar` for `RadarSweep`, ...). Held by `tests/svelte-kit.spec.ts`
  (the layer's components all reached from the index, the engine's API
  handed on whole, no framework in the engine) and the component specs in
  `tests/svelte/`.
- `svelte/backgrounds/`: each generative background is a spec
  (`<name>.ts`: its props, defaults, cell, grid cap, the params it
  derives, what restarts it and its paint) and a one-line `<Name>.svelte`
  handing that spec to `Background.svelte`, the one binding every
  background shares (`spec.ts` the contract): how a background mounts,
  holds, reprints, pauses and restarts lives once there and in
  `useDitherBackground`. A spec that follows the pointer says when
  (`pointer.follows`) and how slowly (`pointer.dampening`);
  `Background.svelte` owns the window listener and the easing. A
  background whose props name its pause, pixel ratio or clock speed
  otherwise says so in its spec (`paused`, `dpr`, `timeScale`,
  `staticClock`), and one styled otherwise than by its blend on the art
  its `styles` (wrapper and art). `useDitherBackground` restarts, repaints
  and pauses on a new VALUE, never on a source merely told it changed (a
  list compared item for item).
- `svelte/world/`: `DitherWorld` over the engine, its GPU engine on
  Threlte (`ThrelteRaster.svelte` inside the canvas `WorldGpuHost.svelte`
  makes, `createThrelteWorldGpu` in `threlte-gpu.ts`): the engine's raster
  shaders as three.js materials, drawn into a two-attachment render target
  and read back through the engine's `unpackRaster`. three.js and Threlte
  load only when a world first asks for the GPU, the canvas is mounted
  into a box never in the page, Threlte's own frame loop is off (each
  raster renders when the world's surface loop asks), and a held frame
  the CPU printed meanwhile prints again once the engine stands.
- A file name is one component: a chart's series part and a background
  never share one (`charts/Radar.svelte` is the radar chart's series part,
  which registers its texture with the chart; the sweep background is
  `backgrounds/RadarSweep.svelte`, exported as `DitherRadar`).
- A module that carries neither classes nor a framework goes in `engine/`;
  a new component goes in its family's folder under `svelte/` and reaches
  shared logic through `../../engine/`.
- Parity: the Svelte layer replaced a Solid layer that is gone. Its
  component specs hold it to what the Solid layer rendered and painted on
  the same scenarios, recorded once in `tests/svelte/reference/<spec>.json`
  (read by `tests/support/parity.ts`'s `reference()`/`both()`, keyed by
  the test's name and its comparison's place in it). A reference is never
  re-recorded: a change that moves a component's output on purpose
  rewrites that entry by hand, in the same change, and says why.

## Local Contracts

- Pixel routines in WebAssembly: the image dither (`ditherImagePixels`)
  and the shader readback dither (`ditherShaderPixels`) are Odin
  (`odin/dither.odin`), compiled by `odin/build.mjs` (`npm run build:wasm`
  here, Odin on the PATH or in `ODIN`) into `src/engine/dither-wasm.ts`
  (the module as base64 beside the sha256 of its source; GENERATED, never
  edited), and reached only through `src/engine/wasm.ts`, which copies a
  caller's typed arrays into the module's memory and back. The module has
  no imports and stays a few KB, so it compiles synchronously on first
  use in every engine and a frame loop or a server render calls it as a
  function. The Odin reproduces the JavaScript it replaced byte for byte
  (f64 throughout, `Math.round`'s ties up, a Uint8ClampedArray store's
  ties to even); edit `dither.odin`, rebuild, commit both.
- Covers: `src/engine/cover.ts` holds every loop under a layer that covers
  the page (`coverPage(el)` raises it, `coverPage(null)` lifts it): the
  loop gates (the engine's `watchVisibility`, so the surface loop and every
  canvas loop gated on it, and the Svelte runtime's `useInviewLoop`) read a covered element as out of
  view and wake as the cover lifts; loops inside the covering layer run on.
  `tests/surface-loop.spec.ts`.
- UI motion is class names (the user's call: "no JS, class names"): what
  a component's DOM does as it moves (a panel's height, an overlay's
  entrance, a word turning, letters typed or decrypted, a count rolling, a
  stagger, a marquee, a hold's fill, a swell under the pointer) is a CSS
  transition or `@keyframes` in the component's own stylesheet, its state
  an attribute or a class the component sets (`data-open`, `data-hold`,
  `data-decrypt`, `data-turn`, ...), its numbers custom properties written
  once per state (`--dk-interval`, `--dk-from`), and
  `prefers-reduced-motion` turning it off in the stylesheet. A cadence the
  stylesheet cannot count runs on one registered custom property per
  component animated from 0 to 1 (`--dk-focus-p`, `--dk-rot-p`,
  `--dk-type-p`, `--seq-p`) and read in `calc()`, a registered
  `<integer>` flooring its wrap. Every keyframe is named `dk-*` (the clock
  holds them by that name). What runs frames in JS is only: the dither on
  a canvas, the wipe's dithered mask (`DitherReveal`), the scene clock its
  painters read (`DitherStage`), a pointer the product follows
  (`BlobCursor`, `TextCursor`, `TextPressure`, `VariableProximity`; the
  pointer-driven `Magnet`, `MagnetLines`, `SnapButton`, `Crosshair`,
  `TargetCursor` and controls a finger moves, `SlideAction`,
  `DitherSlider`, `Knob`, write a transform from the pointer and run no
  loop), a frame that moves nothing, and `CurvedLoop` (left for the
  user's decision: text riding an SVG curve is textPath's `startOffset`,
  which CSS cannot animate). Following a drag is dropped where it was
  decoration (`DitherDrawer`, `CardStack`, `WheelPicker`'s mouse drag): the
  swipe is read as it is let go and CSS carries the rest. Scroll-linked
  motion (`ScrollReveal`, `ScrollFloat`, the `WheelPicker` drum,
  `ScrollVelocity`'s push) is a scroll or view timeline, standing still
  where the browser has none. Held by `tests/css-motion.spec.ts` (each
  piece still running frames listed with why; every keyframe `dk-*`).
- Motion: `src/engine/spring.ts` is Apple's smooth spring (critically damped,
  from rest, settling to within a thousandth by its end, never past its
  mark; one shape at every duration), the `"spring"` easing name in
  `dither-paint.ts`. It also gives the curve as CSS `linear()`
  (`springLinear`) and the closest bezier (`SPRING_BEZIER`, within 3.5%)
  for stylesheets. The `"glide"` easing (`glide`, `GLIDE_BEZIER`, in
  `dither-paint.ts`) leaves at full speed and settles long and soft,
  never past its mark; the site eases everything on it
  (`packages/site/tests/motion.spec.ts`).
- Icons: `src/engine/icons.ts` is the one glyph table; `iconSymbols()`
  writes it as `<symbol>`s (`iconSymbolId`, bare paths: the stroke, its
  width, caps and joins come from the svg that uses a symbol).
  `DitherIcon` draws its own paths, so a copied kit needs no sprite; under
  the `IconSprite` context it is one `<use>` of the sprite the context
  names: a file's URL (an app's own sprite carrying `iconSymbols()`) or
  `""` for a `DitherIconSet` mounted in the page; `null` again inside a
  subtree drawn to an image. The icon cases of
  `tests/svelte/primitives.spec.ts`.

- `DitherCommand` is modal: Escape closes, Tab never leaves it (focus
  returns to its input; the list is arrow-driven), focus restores to the
  opener on close. With nothing matching it shows `empty`: a string, or a
  function that draws it instead, given the
  query.
- `DitherGauge` is an instrument dial, read-only
  (`role="meter"`, valued, named by its `label`, read out as the reading
  and the label): its geometry and its band live in `src/engine/gauge.ts`
  (one 240-degree sweep from the lower left, the band printed through
  `useDitherMatrix` filled to the needle, the zone past `warn` in the
  warning ink); ticks, numerals (every other major past six intervals)
  and the needle are SVG over it. A changed value settles on the kit's
  spring; reduced motion and a director's clock stand it on the reading.
  Guarded by `tests/gauge.spec.ts`.
- `DitherScope` is an oscilloscope screen (`role="img"`,
  named by its `label` or its wave): its trace lives in `src/engine/scope.ts`
  (a named wave or samples in -1..1 across a 5:4 screen; the beam bright
  where it moves slowly and faint on its edges, a glow on the rows beside
  it; a named wave's afterglow is the trace at earlier phases, so a moment
  prints the same however it was reached); the graticule is SVG over it.
  A named wave drifts at `speed` while on screen; reduced motion holds it
  and a director's clock sets its phase.
  Guarded by `tests/scope.spec.ts`.
- `DitherTabs` keeps its marker canvas (the underline or the
  wash) INSIDE the `relative` tablist, positioned from the selected tab's
  offsets: a list that scrolls (more tabs than width) carries the marker
  with its tab and clips it at its edges. Outside the list, it stayed put
  while the tabs scrolled. A tab names its panel in `aria-controls` only
  while that `DitherTabPanel` stands (panels hold their value in the tabs'
  context): tabs that switch content of their own name nothing.

- Zero imports from any other package — the kit must stay copy-out
  portable (docs promise: "copy the folder, alias it"). Dependencies:
  svelte, d3-scale, d3-shape, clsx, tailwind-merge and Tailwind classes,
  with three and `@threlte/core` for the world's GPU engine (peer
  dependencies).
- `palette.ts` is the single source of color truth: 7 seeds, each resolving
  fill/line/star hues, and a raw hue's fill (`hueFill`, which `pixel.ts`
  hands on). Swatch CSS vars in `packages/site/src/app/styles.css`
  mirror it. It is also the ONE reading of WCAG 2 contrast (`toLinear`,
  `toGamma`, `luminance` of an sRGB triple, `contrast` of two
  luminances; in `api.ts`): `label-fill.ts` inks by it, and the site's
  workbench, its lab and the tasks' walk measure with it
  (`tests/palette.spec.ts`).
- `pixel.ts` owns BAYER4, the print screens and bloom presets, and the ONE
  `clamp(v, lo, hi)` and `clamp01` (in `api.ts`) every engine, component
  and the site's own modules hold a number with (`tests/screens.spec.ts`). `SCREENS`
  (`bayer`, `line`, `diagonal`, `dot`, `cross`; `SCREEN_KINDS`) are 4x4
  rank matrices, each a permutation of the sixteen ranks, so every
  `matrix[y & 3][x & 3]` painter takes any of them; `screenMatrix(screen,
  seed?)` jitters one exactly as `pixelMatrixFromSeed` jitters Bayer (the
  same bytes for `bayer`).
- `src/svelte/runtime/screen.svelte.ts` is the ONE way a surface gets its matrix:
  `useDitherMatrix(() => seed)` reads the screen a `DitherScreen` around
  it provides (`ScreenContext`; Bayer without one), seeded as ever;
  the charts' contexts expose the same as `matrixOf(variant)`
  (`useVariantMatrix`, `resolveMatrix` when no screen is around). A
  screen that changes reprints a chart: its print is a memo over what it
  reads, `matrixOf` among it, so a new matrix prints new inks and the
  same matrix the same. A fill
  that carries a label (badge, toggle, button) keeps Bayer through
  `useLabelMatrix`, because a hatch under type breaks its letters.
  `precompile.ts` takes a `screen` option for surfaces that raster
  through it (the gradient passes its screen, the button does not).
  `DitherScreen` is only the provider (`screen`, default `diagonal`, its
  children). Pinned by `tests/screens.spec.ts` (the matrices), the
  `DitherScreen` cases of `tests/svelte/charts.spec.ts` and the screened
  scenarios of `tests/svelte/backgrounds.spec.ts`.
- `timing.ts` is the pure temporal core: DOM-free and clock-free. `steps()` is
  spec-locked to the css-easing-1 positions (jump-end/start/none/both),
  `frameSteps` derives a `frame(fps)` cadence, `frameIndex` is the wall-clock
  frame gate drivers paint through, and `cssSteps` serializes one config for
  the CSS surface so JS and CSS can never disagree. Drivers pick cadence and
  own the clock — the engine never reads time itself. It also holds the
  four motion roles (the user's call, the scoped exceptions to the glide):
  `MOTION_ROLES` (`travel`, a hop along a path, 420 to 620ms; `reorder`,
  cards changing places; `pill`, a value pill changing its text, size or
  place; `bump`, a receiver's pulse on an arrival, the one curve past its
  mark), `ROLE_EASINGS` (`cssEasing` spells each) and `motionRoleCss()`,
  the lines `theme.css` carries as `--ease-<role>` / `--duration-<role>`,
  beside the roles' keyframes `dk-travel` (`--dk-from` to `--dk-to`) and
  `dk-bump` (from `--dk-bump-from`). A component moves on a role only when
  its motion truly is that role (CardStack and NotificationStack reorder;
  the tabs' marker, the nav menu's underline, ExpandTabs, NumberFlow, the
  wallet's figures and the preview rail's label are pills); everything
  else keeps its own curve or the glide.
  `tests/timing.spec.ts` holds the MDN step-graph parity table and the roles
  against `theme.css`; change code
  and table together.
- `sequence.ts` is the pure timeline algebra — the many-animations engine.
  Four node kinds (`track` | `serial` | `parallel` | `stagger`) flatten once
  via `planSequence` into scheduled tracks; `sampleSequence(plan, t)` maps any
  moment to every track (`before`/`active`/`done` + eased `progress`, `raw`,
  `cycle`). Clock-free like `timing.ts`; easing is the same `Easing` shape, so
  `steps()` composes into a sequence. Stagger origins (`start`/`center`/`end`/
  `edges`/index) live in the exported `staggerDelay`. Yoyo settling is
  continuous with the active legs: odd `loop` ends at 1, even at 0 — never
  jump a settled track. `effects/Sequence.svelte` is the same stagger in CSS
  (`Sequence.css`): at start (again on `restartKey`) it lays each child's
  `staggerDelay` as `--seq-delay` and the group's duration, loops, yoyo
  (`alternate`) and easing as custom properties, and every child plays
  `dk-seq`, the registered `--seq-p` from 0 to 1 a cycle; `data-seq`
  (before/active/done) is read off the child's animation as its events
  fire, and `onComplete` once every child is done. The easing is a CSS
  timing function or one of `timing.ts`'s (`cssEasing`: `linear` and
  `steps()` know their CSS; another function plays linear); `frameRate`
  steps a cycle in its place. It starts on view, holds while paused or out
  of view; reduced motion stands every child at its end (`--seq-end`).
  `tests/sequence.spec.ts` (algebra) and the `Sequence` cases of
  `tests/svelte/effects.spec.ts` pin both halves.
- `clock.ts` is the director — external ownership of time. Free-running,
  every animated surface owns its own rAF loop on wall time. `seek(ms)`
  directs them: the loops stand down and each surface paints exactly the
  given moment, in any order (same seed + same time → same pixels);
  `release()` hands time back. Surfaces subscribe with `onSeek` (a `null`
  moment means released → resume through their own `wake`), request no
  frames while `isDirected()`, and paint `directedTime()` when they start
  or wake under direction. Directed semantics per surface:
  the surface loop sets `clock = ms/1000 · timeScale` (pure
  renderers land on the exact frame) and passes `dt` = the step since the
  last directed moment (simulations advance in capture order, so those
  render with one worker; a moment that is not the next step, the first
  included, prints on a clean raster), holds a paused surface on its
  first frame (clock 0) whatever the moment, and prints the moment again
  when what its frame read changes (`holds()` is true while directed); a
  chart's entrance and sparkles are `dk-*` CSS animations
  (`engine/chart.css`), directed like the rest below; spinner, skeleton, progress, avatar and `CurvedLoop` are pure functions
  of the moment. A canvas that changes on a cadence reads the moment from
  `src/svelte/runtime/kit-time.svelte.ts` (`useKitTime(host, reduced)`: the
  run's own ms, advanced by frames while in view, a step at most 100ms, at
  0 under reduced motion unless `"run"`; the directed moment, no frames,
  while directed; on release the run goes on from where it stood), never a
  `setInterval` or `setTimeout` chain: `Antigravity` (`moteAt`: hashed
  motes rising, drifting and swaying in closed form, coming back under the
  box at a hashed place each lap). The kit's CSS motion is the clock's
  too, held in one place, `clock.ts`'s `directAnimation` (exported for
  every piece that animates in CSS, the charts' entrance included): on
  every `seek`, each CSS animation in the document named `dk-*`
  (`KIT_KEYFRAMES`) is paused with its `currentTime` at the moment (delay
  included, so a stagger lands where a free run puts it then; an
  animation that starts on view runs from the composition's 0, as a
  surface does), every running CSS transition is finished (a fresh mount
  has none in flight), and one started while directed is held as its
  `animationstart`/`transitionrun` fires; release plays the held ones on
  from the moment. Scroll-driven animations are left alone (their time is
  the scroll). HyperFrames seeks a page's animations through the same Web
  Animations API to the same moment, so the two agree. So `RotatingText`,
  `TrueFocus`, `TextType`, `DecryptedText` (a hashed glyph a frame at
  60 a second), `CountUp`, `Sequence` and `ScrollVelocity`'s drift show
  their moment exactly, proven in Chromium by
  `packages/site/tests/site/css-motion.spec.ts` (each against the JS
  driver's old model, forwards and back, mounted before the moment and
  after it, and released).
  SMIL is the clock's too: `directSmil(svg)` (in `api.ts`) pauses an
  outermost `<svg>`'s timeline at each directed moment (`setCurrentTime`)
  and lets it play on at the release, so a filter that SVG moves itself
  (`ElectricBorder`'s and `FuzzyText`'s turbulence) prints the same frame
  for the same moment; every component that renders an `<animate>`
  directs its SVG in `onMount` (`tests/design-doc.spec.ts` at the root
  finds them), and its first value is the still attribute, so a timeline
  that never runs (Firefox freezes SMIL on a page without script) shows the
  same filter (the `ElectricBorder` and `FuzzyText` cases of
  `tests/svelte/effects.spec.ts` and `tests/svelte/text.spec.ts`). `directFromHyperframes()` takes direction from
  HyperFrames' `hf-seek` events (`detail.time` seconds): the contract the
  Studio's video export and `src/pages/play` rely on. Pinned by
  `tests/clock.spec.ts` and the directed cases of
  `tests/svelte/surfaces.spec.ts`.
- The paint law: a surface updated in place paints the same pixels as one
  mounted fresh with the same props at the same clock time. What a
  component shows is derived from its inputs and the moment (a signal of
  progress or time, the text or count read off it in a memo), never a copy
  of a prop taken at mount or at a step; a canvas repaints when anything
  its paint reads changes (props, the screen around it, its box); a
  surface that keeps state between frames drops it where a fresh mount
  would not have it. Checked for every component row of the Studio's
  registry by `packages/site/tests/site/paint-law.spec.tsx` (each prop,
  the screen, the theme and the box changed in place against a fresh
  mount, both directed to one moment; `tests/support/paint.ts` reads what
  a canvas shows).
- The theme is CSS, never a canvas's input: a canvas paints the palette's
  fills (`fillOf`, a series' colour, a ramp) over a clear ground and reads
  no theme token, class or scheme, so a theme turn repaints nothing (the
  measured toggle: no paint beyond what was already moving, on the
  landing, the docs and the Studio). Art in the theme's inks is DOM or
  SVG (`currentColor`, `var(--foreground)`) and turns with the root's
  class. A component that needs a theme ink in a canvas is a CSS layer
  over it instead. Pinned by the "theme costs no paint" case of
  `packages/site/tests/site/paint-law.spec.tsx` (every registry row the
  same pixels before and after `.dark`).
- `wipe.ts` is the wipe engine — ordered-dither reveal masks for any DOM.
  `wipeStyle(progress, { cell, seed?, direction, band, width, height })`
  turns a progress into CSS `mask-image/size/repeat/position` values: a
  dissolve (`direction: "none"`) tiles an n·cell SVG whose cells show once
  the threshold sweep passes them (one cell per step of the 8×8 Bayer
  `BAYER8` / `bayerMatrix(n)`, or the kit's seeded 4×4 with `seed`); a
  directional wipe (`right`/`left`/`down`/`up` = where the front travels)
  is a box-sized SVG with a solid front and four dithered density bands
  behind it (`band` cells wide), a dissolve until it knows the box; `iris`
  grows the front as a circle from `origin` (default the box's centre) to
  the farthest corner, its bands as rings. `invert` is the complement (the
  outgoing side): the two masks of one progress share no cell. Pure
  strings from pure numbers (cached by key): the same progress gives the
  same mask, `null` at 1 (remove the mask), the 1×1 empty mask at 0 (the
  other way round inverted).
  `surfaces/DitherReveal.svelte` applies it to its children: manual `progress` (a
  timeline's — it runs no clock of its own), or a timed reveal
  (`duration`/`delay`/`easing`, `restartKey` replays) on the IO-gated rAF
  loop, its delay waited out before the first play and a pause resuming
  where it left off, the kit clock's moment when directed, shown at once under reduced
  motion; `reverse` hides instead; `data-reveal` = hidden|playing|shown.
  A server writes no mask on a hidden reveal: `DitherReveal.css` hides it
  under `@media (scripting: enabled)` until the script's first frame
  writes the mask inline, so a page read without a script shows what it
  holds (`packages/site/tests/site/page-reading.spec.tsx` reads every
  built page for art masked shut).
  The Studio's reels cut between frames with it. Pinned by
  `tests/wipe.spec.ts` and the `DitherReveal` cases of
  `tests/svelte/surfaces.spec.ts`.
- `transition.ts` is the transition engine: view transitions whose two
  snapshots meet through the wipe. `ditherTransition(update, opts)` runs a
  DOM change through `document.startViewTransition` and masks the new
  snapshot (and, with an `ink`, the old one inverted, its front leading by
  a fifth of the run, over the ink as the group's ground) every frame
  through one injected sheet; `target` scopes it to one element (a
  generated `view-transition-name`; the page leaves the snapshots and
  stays clickable, the ink takes the target's radius), else the page.
  `ditherViewTransition(transition, opts)` drives one the browser started
  (a cross-document navigation's, from `pagereveal`). The snapshots' own
  animations stop; a no-op animation holds the transition open until the
  first frame (whose clock starts the run, so a long task first holds the
  first state), then for the run, which drops it to end the transition.
  Without the API, under reduced motion or while the clock is directed,
  `update` just runs (a browser-started one is skipped). Pinned by
  `tests/transition.spec.ts`.
- `score.ts` is the score engine: a film's soundtrack synthesized from its
  cut, sample by sample, in plain arithmetic (polyBLEP oscillators, a
  state-variable filter, a ping-pong echo, Freeverb's hall; no Web Audio,
  no clock). `scoreCut(plan)` takes `{ seconds, clips (where each clip
  begins), marks? (chapter turns: a blip), ticks? (callouts landing: a
  tick), seed?, sampleRate? (44100) }` and returns stereo Float32 PCM: a
  pad that changes chord on every clip (a progression the seed picks) and
  resolves to D major on the last, the Bayer 4x4 as the arpeggio (its
  ranks pick the notes, the grid restarting on every cut) and as the motif
  over the first clip, a pulse that builds with the film and never plays
  under the last clip, a riser, an impact, a crushed noise wipe and the
  interface blip on every cut, the pad and bass pumped by the kick, nothing
  under 25 Hz, a soft clip to a 0.89 peak. `wavBytes(audio, seed)` writes a
  16-bit stereo WAV with seeded triangular dither. The same plan and seed
  give the same samples (it reads no time and no entropy). The Studio's
  films carry it into their videos and preview it. Pinned by
  `tests/score.spec.ts`.
- Type voice: the kit's controls speak `--font-mono` (Button, Badge,
  Toaster, Command), and every overlay that PORTALS to `<body>` carries
  it on its own panel — `DitherDialog`, `DitherAlertDialog`,
  `DitherDrawer`, `DitherContextMenu`, `CenterMorphModal` — because a
  portal leaves the host's font behind (the body's sans, not the page's
  voice). Where the panel takes `class`, a consumer's `font-sans` wins
  through `cn()`. New portaled overlays follow.
- Modal focus: every modal overlay holds focus through `FocusScope` (in on
  open, Tab cycling inside, back to its opener on close; only rendered
  controls are its Tab endpoints, never one hidden by CSS); `DitherDrawer`
  wraps its panel in one while `modal`. Pinned by the
  `FocusScope` and `DitherDrawer` cases of
  `tests/svelte/primitives.spec.ts` and `tests/svelte/overlays.spec.ts`.
- Styling contract: Tailwind is the kit's authoring tool, not a requirement of
  the app around it. `src/engine/theme.css` declares the shadcn-style tokens
  (`--background`, `--foreground`, `--card`, `--popover`, `--muted`,
  `--border`, `--ring`, `--accent`, their `-foreground` pairs, `--radius`,
  `--font-sans`, `--font-mono`, the `--swatch-*` mirror of PALETTE) light at
  `:root` and dark under `.dark` — plain CSS the app's `styles.css` imports
  under Tailwind (its `@theme inline` maps them to `--color-*` utilities and
  must stay in step) and every other styling system themes by redefining.
  `src/engine/base.css` is the box-model and form-control base the components
  assume (Tailwind's preflight is the global version the site uses), scoped
  under `.dither-kit` through `:where()` at zero specificity.
  `src/tailwind/kit.css` is the standalone entry: the two files plus
  Tailwind's utilities with `source(none)` and `@source` limited to
  `@dither-ui/kit/tailwind/` and `@dither-ui/kit/svelte/`, in the
  `dither-kit.theme/base/utilities` layers; `packages/tasks/src/kit-css.mjs`
  (`buildKitCss`, called by the site's build, `kitAdd`; `npm run build:css` writes
  the file alone) compiles it with `@tailwindcss/node` + `oxide` into
  `kit/dither-kit.css` in the site's build (served at `/kit/dither-kit.css`),
  so an app on UnoCSS, vanilla CSS or any CSS-in-JS runs the Svelte layer by
  loading one file, wraps the region in `.dither-kit`, and wins every cascade
  against the kit's layered rules;
  `class` on any component takes any class name (`cn()` merges Tailwind names,
  passes the rest through). `src/engine/theme.ts` sets the tokens from JS:
  `THEME_TOKENS`, `themeVars` (object of custom properties for inline styles
  or a vars contract), `themeCss` (a `:root` / `.dark` block), `applyTheme`
  (writes them on an element, returns the undo); `placeholder` is among them,
  optional. A component may use only Tailwind utilities, its own stylesheet
  and the tokens above — never an app class. Pinned by
  `packages/tasks/tests/kit-css.spec.ts` (the compiled file: tokens, scoped
  base, the utilities, no bare element rules), the stylesheet case of
  `packages/site/tests/site/cards.spec.ts` and `tests/theme.spec.ts`.
- Browser contract: web platform only, every engine. The floor is Tailwind
  v4's (Chrome 111, Safari 16.4, Firefox 128: `@layer`, `color-mix()` in
  oklab, container queries and units, `:has()`, `inert`); anything newer
  is feature-detected or degrades — `requestIdleCallback` (a timeout
  fallback), `startViewTransition` (checked), WebGL2 → WebGL1 with
  extensions (`gl.ts`, `world-gl.ts` leaves uvs unset there), `ResizeObserver`
  and `IntersectionObserver` guarded (no gate → play), `document.fonts`
  optional, `text-wrap`/`content-visibility`/`scrollbar-*` progressive,
  masks in both spellings (`DitherReveal` sets `mask-*` and
  `-webkit-mask-*`; `tones.css` writes `mask` and `-webkit-mask`, each
  composite in its own keywords),
  `-webkit-background-clip` beside the standard one. `copy-text.ts`'s `copyText`
  is the one clipboard path: the async clipboard where it exists, else the
  selection + `execCommand` route (plain http, older engines, automation),
  returning whether it copied (the selection set by range too: iOS selects
  nothing in a readonly field through `select()`). No engine-specific APIs
  (`scrollIntoViewIfNeeded`, `scheduler.postTask`, file pickers) anywhere.
- Touch (iOS WebKit, where pointerdown's preventDefault does not stop a
  scroll): every control a finger drags sets `touch-action` (`touch-none`;
  the slider, knob, colour planes, scrub grip, slide and hold actions,
  signature pad, drawer handle; a model orbits under `pan-y`) and ends its
  drag on `pointercancel` as on `pointerup`. A list option (select,
  combobox, autocomplete) keeps focus on `pointerdown` and picks
  on `click`, so a finger that scrolls the list picks nothing. The video
  player falls back to the video's own fullscreen
  (`webkitEnterFullscreen`) where an element has none (an iPhone), stays
  as it stands where the browser refuses the request (Gecko, a window
  without focus; a refused `play()` likewise), and
  shows its volume slider only where volume is not locked (iOS ties it to
  the hardware buttons): `:volume-locked` where the engine knows the
  selector (a write there can read back, then revert), else a write that
  must read back.
- `keyframes.ts` + `surfaces/DitherStage.svelte` + `surfaces/DitherLayer.svelte` are the keyframe
  engine in container units. `parseLength` turns px numbers and any CSS
  length (`calc()` sums included) into unit terms, `lerpTerms` interpolates
  term by term, `termsToCss` prints one unit plain or several as a
  `calc()`, `termsToPx` resolves against a box (cq units from the box,
  percentages by axis, viewport and font from an env); angles read in deg,
  turn, rad or grad. A `KeyframeTrack` is keys over seconds or percentages
  (`at`; unplaced keys spread evenly like CSS), `duration` (else the last
  key's seconds, else 1), `delay`, `loop` (count or forever), `yoyo`, an
  easing between keys that a key's own `easing` overrides for the segment
  it starts (`EasingInput` or any `Easing` function, so `steps()`
  quantizes); `compileTrack` resolves it once, `sampleKeyframes(track, t)`
  gives state (before/active/done — `Infinity` is any track's settled
  end), cycle, progress and every property: lengths (x, y, custom
  lengths) as terms, numbers (angles, scales, opacity, custom numbers);
  `keyframeTransform` prints the CSS transform with the units kept — the
  browser measures the container — or in px against a box; `resolveSample`
  gives every property as px/degrees (vertical names resolve percentages
  against the height). `DitherStage` is a size query container
  (`container-type: size`, `--cq-w/--cq-h`) owning one clock: the
  visibility-gated rAF loop (dt capped, `frameRate` stop-motion, `speed`,
  looping over `duration`), the kit clock's moment when directed, held
  under reduced motion (layers then sit at their end); it provides `STAGE`
  (time, box, reduced) and `data-stage` (playing/directed/paused/still).
  `DitherLayer` samples its track at the stage's moment and writes
  `transform` in the keyframes' own units, `opacity`, `--layer-p` and
  `--layer-<name>` per property, `data-layer` state, and hands its
  children every property resolved to px/degrees plus progress, cycle, time, width,
  height — the numbers a canvas painter needs; without a stage it holds
  its first key. Pinned by `tests/keyframes.spec.ts` and the
  `DitherStage` and `DitherLayer` cases of
  `tests/svelte/surfaces.spec.ts` (hand-stepped frames and
  observers, directed seeks, reduced motion).
- `containers.ts` + `primitives/DitherContainer.svelte` are the container-query engine —
  children answer to their OWN box, never the viewport (the responsive half
  of the animation stack). The pure core resolves a content-box width
  against a named `CqScale` with CSS range semantics (min inclusive / max
  exclusive — a boundary belongs to the wider bucket; declaration order
  irrelevant; active = highest matching min, `matches` = every overlapping
  bucket, null/-1/[] when nothing matches or the width is non-finite), and
  `quantize(value, step)` is the SPATIAL half of the step idea (`timing.ts`
  quantizes time; step ≤ 0 is identity, output never negative). The wrapper
  sets native `container-type: inline-size` + `container-name` (stylesheet
  `@container` route), observes itself via ResizeObserver `contentRect`
  (transform-safe, the charts' `dimensions.svelte.ts` precedent; silent without the
  observer; through `src/engine/size-watch.ts`'s `watchSize`, the one way
  a kit observer whose report changes layout is applied: on the next
  frame, the latest winning, never inside the observer's delivery, where a
  new bucket (or the surface loop's canvas size) resizes the box it
  observes, a loop the browser reports on the window,
  `tests/size-watch.spec.ts`; a
  setTimeout(0) `clientWidth` guard fires only if nothing
  reported — never overwrite a real observation with the zero read), and
  publishes `data-cq` (active bucket) + `--cq-w`/`--cq-h` (content-box size,
  raw or quantized together) + `--cq-i` (ordinal) + its children's scope
  `{ width, height, size, index, matches }`. Its stylesheet ships the
  container-relative reference keyframes `dither-cq-traverse`
  (translateX ±100cqw) and `dither-cq-rise` (translateY ±100cqh): motion
  measured against the query container, small-viewport fallback when none —
  never vw/vh, never the animated element's own box (`tests/container.spec.ts`
  reads the stylesheet for the units and the viewport leak).
  Unmount disconnects the observer and clears the timer (leak contract).
  `tests/container.spec.ts` (boundaries, ordering, overlaps, quantize) and
  the `DitherContainer` cases of `tests/svelte/primitives.spec.ts`
  (observer, var/attr writes, scope state, silent-observer fallback) pin
  both halves.
- Seed-generative contract: a `number` is a deterministic SEED everywhere a
  visual input is accepted — `VariantInput` (texture via `textureFromSeed`),
  `BloomInput`/`PixelBloomInput` (`bloomFromSeed`; pixel.ts mirrors the exact
  PRNG+ranges, keep them in sync), `EasingInput` (`easingFromSeed`), and hue
  colors. The dither MATRIX itself is seeded (`matrixFromSeed` /
  `resolveMatrix`, mirrored as `pixelMatrixFromSeed`) — the threshold pattern
  varies per seed. Luminance coefficients (alphaFloor/alphaRange/intensityLift)
  live in `TextureConfig` and seed with the texture. The live-edge effect is
  GENERATIVE, not a preset: `effectFromSeed` returns `EdgeEffectParams` (drift
  x/y, gravity, twinkle, trail, spread, flow, burst) — a point in a continuous
  motion space — and `glyphFromSeed` returns the particle SHAPE (a `Glyph`:
  core + seeded rays → dot, plus, x, streak, asterisk). Seeds yield infinitely
  many behaviors AND shapes (sparkle/rain/comet are just regions). ONE particle
  loop stamps any glyph moving any way; add variety by widening the param
  space or glyph generator, NEVER by adding a branch. The `effect` prop is a
  NUMBER seed that pins the motion independent of the master seed (else master
  seed, else a gentle default). Sparkle character (twinkle freq, star
  brightness/burst, crosshair alpha) still seeds via `sparklesFromSeed` for the
  crosshair; the master `seed` flows to the cartesian canvas through
  `ChartContextValue.seed` so star positions AND render coefficients derive
  from it. The ENTRANCE reveal is seeded (`revealFromSeed`): jitter=0 is a
  clean sweep (optionally reversed), higher jitter dissolves the fill so it
  develops out of order — half of all seeds stay a clean sweep. A column's
  dissolve threshold is `revealThreshold` (capped at 1, so the finished
  reveal holds every column; the cartesian canvas calls it).
  Chart roots take a master `seed` prop deriving duration, delay,
  easing, stagger, sparkle character, geometry, matrix, bloom (+ startAngle on
  polar) with precedence: explicit prop > seed derivation > house default. All
  seed fns live in `dither-paint.ts` (mulberry32, params clamped to usable
  bands) — extend seeds there, never in per-component paint loops.
- `DitherSpinner` is generative like the charts: `spinnerFromSeed` samples three
  axes — SHAPE (0 circle ring / 1 square box-ring / 2 bar; each cell gets a
  path coord `t` walking that outline via `squareT` for squares), FLOW (0 sweep
  comet / 1 pulse breathe / 2 travelling wave), and DETAIL (arc/taper/segments/
  spokes/innerRatio). One seed → a rotating ring, a breathing square, dashes
  racing a bar, a travelling-wave donut. ONE render loop resolves membership+t
  by shape then brightness by flow — add variety by widening the axes, never by
  branching per preset. Default (no seed) is a clean rotating circle arc.
- `FaultyTerminal` is a CRT glyph wall: `faulty-terminal.ts` lights a grid of
  glyph cells with animated value-noise/fbm, then applies scanlines, glitch,
  flicker, chromatic aberration, barrel curvature, tint and ordered dithering.
  It is a WebGL-free reimplementation (canvas + Bayer only; `DitherShader` is
  the one surface that uses WebGL, as a GLSL evaluator) — the `dither` prop
  is the ordered-threshold intensity (0 smooth -> 1 hard 1-bit). Its root is
  `relative h-full w-full` (self-sizing), NOT `absolute inset-0` like
  DitherGradient, so it renders filled in Studio's generic widget renderer and
  registers as an ordinary `COMPONENT_REGISTRY` entry instead of a bespoke kind;
  pass `class="absolute inset-0"` to use it as a background layer.
- `Ferrofluid` is the same family: `ferrofluid.ts` fuses two fbm layers with a
  smooth-max (metaball union tuned by `fluidity`), lights the iso-surface's
  contour rim, tints it across the `colors` array by height, then shimmer-grains
  and ordered-dithers it. Same WebGL-free, self-sizing, generic-registry rules
  as FaultyTerminal; the pointer raises a magnetic spike eased by
  `mouseDampening`, and `dpr` scales the backing resolution.
- `Aurora` (`aurora.ts`) is the same family: fbm drives a wavy curtain edge lit
  into vertical rays and tinted across the `colors` ramp by width. All the
  generative background surfaces (FaultyTerminal, Ferrofluid, Aurora, and the
  ones that follow) share these rules: WebGL-free canvas + Bayer, a self-sizing
  `relative h-full w-full` root, and an ordinary `COMPONENT_REGISTRY` entry.
- `Circuit` (`circuit.ts`) is a board: `circuitBoard(cols,
  rows, { density, pitch, seed })` lays chips on a lattice (a node of
  clearance each) and routes traces from their pins, then free runs, in
  straight runs with 45 degree jogs that never take a held node nor cut a
  diagonal between two, ending in a via or a pad; `boardFor` keeps a few
  boards by size and knobs; `paintCircuit` prints the packages (rim,
  dithered body, pin-one notch), the traces a shade under `ink`, and a
  signal per trace whose head (`signalHead`, a pure function of time)
  runs in `pulse` with a `SIGNAL_TAIL` fading through the thresholds.
  Guarded by `tests/circuit.spec.ts`.
- `HeatTrail` (`heat-trail.ts`; exported as `DitherHeatTrail`) is the
  pointer printing: heat per cell, `trailTo` stamps the kit's diamond
  (hottest at its heart, its rim `RIM_COOL` cooler, so a stroke cools from
  its edges in and tapers like a comet, never one width along) at every cell from the stroke's last point, so a
  fast hand never leaves a gap, `trailLift` ends a stroke, `coolTrail`
  takes the same heat from every cell (`dt / cool`) until the field is
  exactly empty, and `paintTrail` shows a cell while its heat clears its
  threshold, in the ramp's ink for its heat (coolest first). The
  component listens on the window (content over it never blocks the
  hand), ignores a finger (it scrolls) and reduced motion, and paints only
  while something cools. `pinned`: a box fixed to the viewport over a
  scrolling page, whose print rides the page (`scrollTrail` moves the heat
  whole cells and lets go of what leaves). Not `PixelTrail` (coarse blocks fading by alpha,
  one cell per event). Guarded by `tests/heat-trail.spec.ts`.
- `world.ts` + `models.ts` + `world-gl.ts` + `world/DitherWorld.svelte` are the 3D
  surface. `models.ts` is the parsers' entry (`MODEL_FORMATS`, `formatOf`,
  `sniffFormat`, `externalResources`, `parseWorld`) over one file a format
  in `models/` (`vrml-grammar.ts`: the tokenizer, the node grammar and a
  node's field readers; `vrml.ts`: VRML97 / X3D classic and 1.0 nodes into
  a world; `x3d.ts`, `gltf.ts`, `obj.ts`, `stl.ts`, `ply.ts`, `off.ts`;
  `shared.ts`: bytes and text, the default grey, a ring's mean colour,
  `MAX_NODES`, `splatWorld`), every public name handed on from
  `models.ts` as before. It parses model files into a `World`, bounded against
  a hostile file: a scene graph is walked for at most `MAX_NODES` (shared
  DEF/USE instances counted each time), a list or face a file declares is
  held to the tokens it carries, an ElevationGrid to 1024 posts a side;
  meshes (faces,
  lines or points; positions in world space, or node space when animated;
  palette indices for the material and, when the file colours faces or
  vertices, per triangle — a world holds ≤ 255 colours, the rest snap),
  nodes (animatable transforms with sampled tracks), directional lights,
  the headlight flag, the first viewpoint, a bounding sphere at time 0 and
  the cycle length. `MODEL_FORMATS` lists them, the one source of
  `ModelFormat` (the docs' Engine index counts it). Formats: VRML97 / X3D
  classic and VRML 1.0 `.wrl` (one
  lenient tokenizer + node grammar — DEF/USE, PROTO/EXTERNPROTO skipped,
  ROUTEs collected, enums, bare children for 1.0's Separator state machine;
  Transform/Group/Switch/LOD/Shape/Material/IndexedFaceSet (+ Color per
  face or vertex)/IndexedTriangleSet/TriangleSet/IndexedLineSet/PointSet/
  Box/Sphere/Cone/Cylinder/ElevationGrid/Viewpoint/DirectionalLight/
  NavigationInfo; 1.0's Translation/Rotation/Scale/MatrixTransform/
  Coordinate3/ShapeHints/Cube), X3D XML (`parseXml`, a small element +
  attribute reader, mapped onto the same nodes by containerField), glTF 2.0
  (`.glb` chunks or `.gltf` JSON with data: URIs; external buffers come
  pre-fetched through `ParseOptions.resources`, listed by
  `externalResources`; accessors with strides and normalized ints,
  triangles/strips/fans/lines/points, baseColorFactor, doubleSided,
  COLOR_0, node TRS or matrix, the FIRST animation's translation/rotation/
  scale channels incl. STEP and CUBICSPLINE values), Wavefront OBJ (`v`/`f`
  with slashes and negative indices, `l`, `p`, vertex colours, `usemtl`
  groups coloured from the `mtllib` via `parseMtl`), STL (ASCII + binary,
  two-sided, z-up swung to y-up by default), PLY (ASCII, binary little and
  big endian; vertex and face colours, edges, point clouds; a binary vertex
  element of float32 Gaussians, a trained capture, becomes splats) and OFF
  (face colours), and Gaussian captures (`splat`: the 32-byte `.splat`
  record). Splats live in `splats.ts` (no world import; world.ts imports
  it): a `SplatCloud` (positions, covariances from scale and rotation,
  colours, opacities, at most `MAX_SPLATS`, every k-th past it) on
  `World.splats`, its colours snapping to a 6-level colour cube in the
  palette; `finishWorld` bounds it without its stray splats (2nd to 98th
  percentile); `layCapture` composites it over either engine's target
  (each Gaussian's 2D footprint through the perspective's Jacobian with a
  cell's blur, a counting sort near to far, front to back until a cell is
  opaque or a nearer mesh stands there; covered cells take the cube entry
  and their luminance as the shade, their depth where they turned half
  opaque), so the shared pass prints a capture like a mesh. A capture's y
  runs down: `up` defaults to "-y" for one. Guarded by
  `packages/site/tests/splats.spec.ts`. Animation: a VRML `TimeSensor` →
  `PositionInterpolator` /
  `OrientationInterpolator` → `ROUTE … set_translation/rotation/scale`
  chain (also X3D's `<ROUTE>`) makes that Transform a `WorldNode` whose
  tracks hold keys in seconds (key × cycleInterval, loop, startTime);
  everything static between nodes folds into the node's `pre` matrix and
  static meshes stay baked. `world.ts` is the engine, standing on files of
  its own that it re-exports under the names it always exported:
  `world-math.ts`, column-major mat4 +
  quaternion math (`composeTransform` = T·C·R·SR·S·-SR·-C); `world-shapes.ts`,
  the VRML primitives (y up, CCW outward); `world-scene.ts`, the `World`
  and its types, `addMesh` (bakes the matrix, reverses
  rings for `ccw FALSE` or a mirroring matrix, fan-triangulates, keeps
  polygon outline edges with their owning triangle, registers colours),
  `sampleTrack` (lerp / step / shortest-path slerp, looping or clamped),
  `nodeMatrices(world, t)` (cached per time), `posedPositions`,
  `finishWorld`; `world-sample.ts`, `sampleWorld` (below). `world.ts`
  itself holds `cameraOf` (orbit camera around the sphere: `yaw`/`pitch`
  degrees, `zoom` 1 frames the sphere, eye never inside it, camera-space
  lights) and the two-stage renderer: stage one fills a `WorldTarget`
  (shade 0-1, depth from the eye, palette index + 1) — `rasterizeWorld` is
  the CPU engine (edge-function rasterizer with a z-buffer, flat Lambert
  from the headlight + the file's lights, back faces culled on solid
  meshes, per-vertex fbm `meshGrain` interpolated into the shade) and
  `world-gl.ts` (`createWorldGpu`) is the GPU engine: the same contract
  through WebGL2 (WebGL1 with derivatives + uint indices), flat normals
  from derivatives, the colour index as a vertex attribute (expanded
  buffers for per-face colours), node poses as a per-mesh matrix uniform,
  a 16-bit depth code read back into the target — on WebGL2 through its
  own two-attachment framebuffer, so the texture coordinates come back too
  (`packUv`'s encoding: 16-bit s, 16-bit t offset by one, 0 = no uvs);
  WebGL1 leaves them unset. What any GPU raster of the world needs is
  exported once beside it (`RASTER_VERTEX`/`RASTER_FRAGMENT`,
  `rasterArrays`, `rasterGrain`, `rasterFrame`, `rasterModel`,
  `unpackRaster`): the Svelte layer's Threlte engine draws with them and
  fills the same target cell for cell. Stage two `paintTarget`
  is shared and never knows the engine: fill mode thresholds the shade
  against the Bayer cell (lit cells take the fill at full alpha, the rest
  `shade` alpha), `material` does the same in the file's colour, `ramp`
  (the kit's `sampleRgbGradient` palette engine) picks a band by lighting
  and dithers between bands over an opaque silhouette with `dither` 0-1
  blending to the smooth gradient, `fog` fades by depth, `texture` (a
  RasterBuffer) wraps a raster onto the model through the target's uvs —
  the texel under the cell (repeating), its alpha in the shade, meshes
  without uvs keep the fill; then outlines
  (`wire`, owning-triangle facing, never a fan's diagonals), line sets and
  point sets draw depth-tested against the finished z-buffer. `paintWorld`
  = CPU stage one + stage two; same world + time + view + style → same
  bytes. `sampleWorld(seed)` writes the default content as real VRML97
  text with its own TimeSensor/ROUTE animation (seed-generative like
  everything else). The component loads `src` (fetch, format by name then
  by sniffing, side files resolved relative to it) or inline `source`,
  derives the initial pose from the file's Viewpoint when
  `yaw`/`pitch`/`zoom` are unset, poses the file's animation at the kit
  clock (`animate`, or a pinned `time`), picks the engine (`auto` = GPU
  above ~40k triangles, CPU otherwise; a forced `gpu` that fails says why
  and falls back), draws the bloom layer (`pixelBloomStyle`) in
  `afterPaint`, orbits by pointer drag (`touch-action: pan-y`) and arrow
  keys (focusable `role="img"`, `data-engine` says which engine drew), and
  shows an honest note for loading/empty/error. Light a model gives off:
  `World.glows` lists the palette entries that glow (a VRML face whose
  Material has an `emissiveColor` takes it, through `addMesh`'s `glow` and
  `colorIndex`'s, an entry never shared with a plain face of the same
  colour), and `paintTarget` paints them in their own colour, the shade
  lifted to `GLOW_FLOOR`, whatever the mode (fill, material or ramp).
  A model is also a build
  (`src/engine/assemble.ts`, `createAssembly`): it comes apart once into its
  pieces (each connected run of triangles, union-find over shared
  vertices, so a model comes apart along its own seams), and `frame(view,
  camera, { build, scatter, nudge }, dt)` hands the renderer a world of
  plain static meshes for that moment, so both engines and the shared
  paint draw it unchanged: pieces start shape by shape in the order the
  file gives them, each shape's pieces by height (a flat shape, a floor
  or a plate, from its middle out; seeded jitter), each flying in from beside its place over `ARRIVAL` of the
  build on the kit's spring and painted in the heat (its own glowing
  palette entry, `Assembly.hot`) until it lands; pieces not yet started wait as
  a dotted cage of their outlines (a points mesh); `scatter` pushes and
  turns them outward; `nudge` leans the pieces near a point on the target
  away from it, eased back by `dt`. Whole and still it is the model as it
  was. A piece's turn is taken as a cosine and sine once a frame, never
  per vertex, a static model's cage dots are laid once per edge and
  copied in, never pushed dot by dot each frame, and the pose is pinned
  bit for bit (`POSE_HASH`). `DitherWorld` takes `build`, `scatter`, `heat` (the hot colour,
  the ember by default) and `nudge` (the pointer's point); it takes the
  model apart only when one of them asks.
  `packages/site/tests/assemble.spec.ts`.
  Running on the CPU engine's plain case (no GPU, no GLSL material, no
  channels, not directed, not paused) it paints in a worker
  (`src/engine/world-offload.ts`, the page's side: each paint shows the
  worker's latest moment and asks for the one due at the next paint;
  `src/engine/world-ask.ts` + `src/engine/world-worker.ts`, the worker's: it
  keeps the model, handed over once, and its assembly), the same bytes the
  page would paint; the first paint, a worker that fails to load and a
  page without workers paint here (`tests/world-offload.spec.ts`).
  `tests/world.spec.ts`,
  `tests/vrml.spec.ts` and `tests/models.spec.ts` pin the engine, the
  grammars and every format. Texture coordinates: `Geometry.uvs` (st per
  point; (0, 0) is the texture's top-left) or per corner through
  `faceUvs` — `addMesh` then bakes one vertex per (point, uv), so a seam
  splits and equal corners share; the primitives carry theirs (box faces
  whole and upright, sphere equirectangular, cylinder and cone sides
  unrolled with planar caps, elevation by grid), the parsers read OBJ `vt`
  (t flipped), glTF `TEXCOORD_0` (as is), VRML `TextureCoordinate` +
  `texCoordIndex` (t flipped; X3D through the same builder) and PLY
  `s`/`t`; `WorldMesh.uv` per vertex interpolates perspective-correct into
  `WorldTarget.uv` (s = -1 where a mesh has none).
- The render graph: every surface on the surface loop is a
  `DitherSurface` — `raster()` (the last painted buffer), `pull(ms)`,
  `version()`, `canvas()` — returned by `useDitherBackground`, handed
  out by `DitherWorld`/`DitherShader` (their `ref` callback's `{ surface }`)
  and reachable
  from any kit canvas through `surfaceOf(canvas)`. `pull(ms)` is the edge
  contract: under direction it paints the moment `ms` on demand when the
  source has not painted it yet (a moment paints once — the clock's own
  call then agrees), free-running it returns the latest raster; so a
  consumer always reads a source at its own time stamp whatever order the
  clock reaches them in, and a chain of surfaces seeks and renders as one.
  Consumers: `DitherShader.channels` binds up to four sources as
  `iChannel0..3` (a surface, what a component hands its `ref`, a kit
  canvas → its surface; any other canvas, image or video → its current pixels, uploaded
  upright with FLIP_Y, nearest-sampled, `iChannelResolution` set — all
  through `gl.ts`'s `createChannels`), `DitherWorld.channels` skins the
  model: without a shader the first channel is the texture (`rasterOf`
  turns it into a raster — a surface's own at the moment, or an image,
  canvas or video read through a 2D context at up to 512 px — and
  `paintTarget`'s texture mode samples it per cell on either engine), and
  `DitherWorld.shader` is a GLSL material over the finished target:
  `wrapMaterial` wraps `mainMaterial(out vec4, in vec2)` (or a Shadertoy
  `mainImage`) with `dk_cell/dk_shade/dk_depth/dk_covered/dk_color` over
  the target packed by `packTarget` (R shade, G palette index + 1, B+A a
  16-bit depth across the bounding sphere, empty cells far), the palette
  as a 256x1 texture, and `dk_uv` (the cell's st, t flipped to GL's) /
  `dk_textured` / `dk_texture` (iChannel0 at `dk_uv`) over the uv map
  packed by `packUv` plus the material's own `iChannel0..3` (the
  component's `channels`, uploaded after the three maps); `createWorldMaterial` runs it on the
  component's context (shared with the GPU engine; each pass sets its own
  GL state) and `paintMaterial` thresholds the readback's alpha against the
  Bayer cell with the readback's rgb (zero stays clear, so a material may
  ink outside the silhouette), then `drawOverlays` as usual. Pinned by
  `tests/surface.spec.ts` (the pull contract under a fake 2D context) and
  the material cases in `tests/world.spec.ts` / `tests/shader.spec.ts`.
- `gl.ts` is the kit's one piece of WebGL plumbing, shared by the GLSL
  surface, the world's GPU engine and the material pass: `createGl` (an
  offscreen WebGL2 or WebGL1 context, context-loss flag, `size`, `read`
  back, `readBehind` (WebGL2: the read into a pixel buffer behind a fence,
  collected on a later call once the GPU is done, an earlier draw's
  pixels or null; never a stall; WebGL1 reads at once;
  `tests/gl-readback.spec.ts`), `dispose`), the context's life: `lost()`
  from the loss itself (`isContextLost`, before its event), the loss kept
  for the browser to restore (`webglcontextlost` prevented), `generation()`
  moving on a restore, after which an engine drops (never deletes) every
  object it holds and makes them again (the GPU engine, the material pass,
  `DitherShader`); `dispose` loses the context whole and deletes nothing
  one by one, and a component lets its context go before its engines (on
  WebKitGTK an object deleted in a context about to go was another live
  context's of the same name: the docs' GLSL-material world drew from
  nothing on its second Run); an engine deletes what it made only on a
  shared context that lives on (`tests/gl-context.spec.ts`, the context
  cases of `tests/svelte/carried-shader.spec.ts`), the program in steps that never
  wait on the driver until asked: `startProgram` (both stages and the link
  handed over, no status asked), `programReady` (KHR_parallel_shader_compile's
  completion status; ready where the driver cannot say), `finishProgram`
  (the program or the compiler's first line: fragment, vertex, then link),
  `dropProgram`; `buildProgram` is start and finish at once, for programs
  needed now (the world's engines; `tests/shader-compile.spec.ts`), and
  the channel binding: `ChannelInput` (a surface, what a component
  hands its `ref`, a kit canvas → its surface; any canvas, image or video),
  `bindChannel`, `createChannels` (the four textures of one program,
  re-uploaded only when a surface painted, upright,
  `iChannelResolution` / `iChannelTime`), `uploadRows` (a raster's rows
  flipped bottom-up in a reused copy as it goes up: every array upload of
  the kit's, the world's target and coordinates too; `UNPACK_FLIP_Y_WEBGL`
  only for an image, canvas or video, since Gecko deprecates it for arrays
  and warned on every frame; `tests/gl-upload.spec.ts`) and `rasterOf` (the same input as
  a raster for the CPU engines). The GPU is only ever an evaluator — every
  surface still dithers on the CPU.
- `shader.ts` + `shader/DitherShader.svelte` are the GLSL surface. The pure half:
  `wrapShader` builds a program around a user fragment shader — Shadertoy's
  `mainImage` gets the Shadertoy uniforms plus the kit's (`iColor` the
  component colour 0-1, `iSeed`, and `dk_bayer4(fragCoord)`, the 4x4 Bayer
  threshold in closed form) and a `main` (GLSL ES 3.00 under WebGL2, 1.00
  under WebGL1), a raw `main` compiles as written (default float precision
  added when missing, `#version 300 es` honoured) — and
  `ditherShaderPixels` turns the GPU readback (rows bottom-up) into the
  raster: colour mode quantizes each channel to `levels` through the Bayer
  cell (2 = the eight-colour look), mono thresholds luminance into the tint
  with a `shade` floor, a `palette` ramp dithers luminance across its bands
  (`sampleRgbGradient` for the smooth end of `dither`); the shader's alpha
  carries. `shader-pass.ts` is the component's work, shared by every
  layer: its source (`createShaderLoader`: inline, the seed's sample, or a
  fetched file) and its GPU half (`createShaderPass`): one `gl.ts` context
  at the cell resolution (released on unmount), feeds `SHADER_UNIFORMS` (the Shadertoy set, the
  kit's, and the glslsandbox / Book-of-Shaders aliases), reads back and
  dithers each frame (running, through `readBehind`, a paint behind and
  never a stall; a paused surface's frame and a directed moment through
  `read`, exact); `iTime` is the kit clock, so it seeks and renders
  like every surface (HyperFrames' renderer has WebGL2 through SwiftShader
  — verified by a real render). Without WebGL it shows "WebGL is not
  available"; a compile error shows the compiler's first line. Its first
  cost, the context and the program's compile, is started at idle as it
  comes within a screen of view (never for one far off, so a page of
  shaders holds no contexts it never shows): paid in its first frame it was
  a stall just as it came into view
  (`tests/svelte/carried-shader.spec.ts`). The
  compile runs in the driver's background: a running shader holds its
  raster and asks `programReady` each frame, collecting the program once it
  is; a paused frame or a directed moment collects it at once, exact
  (`tests/shader-compile.spec.ts`, `tests/svelte/carried-shader.spec.ts`).
  `sampleShader(seed)` is the seeded default source. `tests/shader.spec.ts`
  pins the pure half.
- `src/engine/surface-loop.ts` (`createSurfaceLoop`; bound to a component by
  `src/svelte/runtime/surface.svelte.ts`'s `useDitherBackground`) is the single
  shared runtime
  for that family: throttled rAF loop, backing buffer + upload, visibility gate,
  resize, dpr, static/reduced-motion single frame, and the mount/restart/teardown
  lifecycle. It returns the surface's `DitherSurface` (see the render
  graph). `cell` is a number or a getter (a `cell` prop); `afterPaint`
  runs after the upload with the canvas (bloom layers copy it). `paused` holds
  the raster but never leaves it blank: the first frame, and the frame after
  a restart, still paint before the loop stands down (so a paused surface
  repaints when a `restart` source such as a drag changes); a surface out of
  view at first paints that frame as it comes into view, and a pause that
  lands before it keeps it (`tests/surface.spec.ts`). A restart keeps a paint already queued: a `restart` source driven
  every frame (a `time`, a `scatter` from the page's own clock) once
  cancelled each queued paint and starved the surface until the driving
  stopped (`tests/surface.spec.ts`). A still surface
  (static mode, reduced motion) paints its one frame in `start()` and the
  visibility wake never starts the loop behind it — it did once, and every
  background animated under reduced motion as soon as it scrolled into view.
  A held frame (static mode, reduced motion, paused) is printed from what
  its `render` read, so it prints again when one of those changes, the
  moment kept (no restart, no entrance replay, `startNow` untouched): the
  core's `holds()` says a paint leaves such a frame and `repaint()` prints
  it again, a still frame after the framework's pending changes and never
  beside a restart the same change caused (one change, one paint), a paused
  one through the loop, once, where it shows or as it comes into view;
  nothing while the loop runs (it reads its inputs every frame), before the
  mount or for a precompiled surface, and under the kit clock's direction
  the print waits for the release. The Svelte binding tracks `render`'s
  reactive reads while the frame is held (an `$effect` over a held
  paint) and calls `repaint` on the first to change, so a component names
  no paint input: its `restart` list holds only what must start the run
  over, compared by value. A `render` must not write state it reads on
  every paint.
  (`tests/surface-loop.spec.ts`; the held-frame scenarios of
  `tests/svelte/backgrounds.spec.ts` and `tests/svelte/surfaces.spec.ts`.) A surface outside this loop that paints a
  still frame lists every input its paint reads in its own repaint effect,
  its `useDitherMatrix` matrix among them (`DitherSpinner`, `DitherAvatar`,
  `DitherGradient`'s seed; the same cases).
  Its optional `frameRate` getter gates painting on
  `timing.frameIndex` boundaries — between boundaries the raster is held
  (stop-motion cadence, no upload), 0/undefined keeps the smooth ~30fps
  throttle. Both cadence gates run BEFORE `measure()` — a held frame never
  reads layout (gating the per-vsync `getBoundingClientRect`/`getContext`
  cut script time 28% on three 8fps surfaces), and a boundary is consumed
  only by a frame that actually paints. A painting frame reads nothing from
  the page either: the element's box is read once and then only when the
  ResizeObserver reports (`watchSize`: on the frame after the report, so
  sizing the canvas never resizes the box inside the delivery), the canvas's context is
  asked for once per element, and the observer's report repaints a held
  surface only where it shows (its first report on observe painted every
  paused surface down the page at load); a surface first painted out of
  view waits for the visibility wake (`tests/surface.spec.ts` counts the reads).
  Every paint books its time against one budget a frame
  (`src/engine/frame-budget.ts`, `FRAME_BUDGET_MS` 8, shared by every surface):
  past it a due paint waits a
  frame, consuming nothing, and one that waited always paints, so no
  surface runs more than a frame late and where several cadences meet the
  frame holds the budget and one paint, not all of them
  (`tests/frame-budget.spec.ts`).
  EVERY background component exposes the matching `frameRate` prop
  (default 0) and passes it through; the studio registry row and the docs API
  table carry the same row. A new
  background is just an engine `paint*` fn plus its spec and one-line
  `.svelte` (above) that resolve props and pass a `render(buffer, clock, dt, elapsed)` callback —
  never re-implement the loop per component. Per-frame extras stay in `render`:
  page-load fade reads `elapsed`, eased pointers read `dt`.
- `poster.ts` + `DitherPoster`: the palette printed as tone.
  `posterLayout(seed, inkCount)` cuts the surface into 3 or 4 columns of 1
  or 2 tiles (a tile's ink never the one above it, nor with three inks or
  more the one beside it), each running its ink along a ramp (down or
  across; some solid) through the screen into a second ink or the ground,
  and places the kit's diamond (sized by the surface's shorter side and
  landing whole while it fits, so a portrait print keeps it; a mark grown
  past half the surface eases to its middle, so a swell can cover the
  surface whole with no jump), inside which every
  tone turns over (the tiles' negative) and the screen slides `speed` cells a second on the
  clock; `ground` `transparent` leaves open cells clear. Its screen is the
  one around it, else Bayer. Pinned by `tests/poster.spec.ts`.
- `format-number.ts` (`formatFixed`) is how a counter
  prints a number with its decimals fixed: one `Intl.NumberFormat` a
  precision, made once; `CountUp` (an odometer column a digit, rolling from
  where `from` stands to `to` on an ease-out, `countPlaces`) and
  `NumberFlow` use it.
- `noise.ts` is the single source for the 2D value-noise/fbm those surfaces use;
  `sampleRgbGradient` in `palette.ts` is the single out-param colour-ramp
  sampler they tint with. Add new generative backgrounds on top of both — never
  re-derive hash/valueNoise/fbm or a per-pixel gradient lerp per component.
  `valueNoise` and each octave of `fbm` keep their last four lattice cells
  and each one's corner hashes, so a raster walk hashes once per cell
  crossed even when a painter samples two or three fields a cell; their
  output stays bit-identical to the plain hashes. A sample that depends on
  a column alone (an aurora's curtain edge) is worked out once per column
  a frame, never once per cell.
- Perf seams (measured on the docs page, 6x-throttled mobile):
  `DitherImage` defers its `src` fetch behind an IntersectionObserver
  (400px rootMargin, eager fallback when the observer or element is missing) —
  never pull the source at mount when the frame is offscreen.
- Loop visibility contract: self-scheduling rAF loops in the text/animation
  family (CurvedLoop, TextCursor, TextPressure, VariableProximity,
  GhostCursor, BlobCursor; and through `useKitTime` Antigravity) run through
  `src/svelte/runtime/in-view.svelte.ts` (`useInviewLoop`) — `start` only on the
  first IntersectionObserver hit,
  `stop` when the host leaves, `start` idempotent, never an optimistic start
  at mount (measured: ungated demos burned ~440 rAF/s offscreen on docs).
  Without IO the loop is always-on — the old behaviour, which is what jsdom
  tests get. A new looping component uses this runtime, never a bare
  mount-time `requestAnimationFrame` chain.
- Per-letter text keeps its words wrappable: `VariableProximity` (both
  ports) renders a space as a plain space between the letters' spans (no
  `\u00a0`), so a sentence breaks between words, never inside one, and
  the letters stay the root's only element children for the frame walk.
- Text animations (`GradientText`, `ShinyText`, `GlitchText`, `SplitText`,
  `RotatingText`, `CountUp`, ...) are a separate family: DOM and CSS, NOT
  canvas/Bayer. They still ship as `Dither*` exports,
  register in `COMPONENT_REGISTRY`, and must honour `prefers-reduced-motion`
  (CSS `@media` or `pixelPrefersReducedMotion`). Wrapping effects take arbitrary
  text as children; char/number effects take a `text`/`to` prop. Docs live in
  `packages/site/src/pages/docs/text/`.
- Interaction/motion effects (`AnimatedContent`, `FadeContent`, `Sequence`,
  `Reveal`, `Stage` + `Layer`, `GradualBlur`, `StarBorder`,
  `ElectricBorder`, `GlareHover`, `Magnet`, `ClickSpark`, ...) are
  another DOM/CSS/pointer family: wrappers of their children (reveal-on-view, animated
  borders, hover glare), timeline-driven children (`Sequence` writes
  `--seq-p`/`data-seq` — see its engine bullet), the container-query scope
  (`DitherContainer` — `data-cq`/`--cq-*` + scope state; and
  `AnimatedContent.distance` accepts CSS length strings — `"4cqw"` makes a
  reveal measure its parent container, numbers stay px), or area wrappers
  (cursor +
  click effects on a canvas
  overlay). Same rules: `Dither*` export, `COMPONENT_REGISTRY` entry (wrappers use
  `slotText`), reduced-motion aware. Docs live in
  `packages/site/src/pages/docs/animations/`.
- The layout family (`DitherShell`, `DitherRail`, `DitherConsole`,
  `DitherCanvas`, `DitherGrid`) is pure DOM/CSS — frames around their children for
  dashboards. `DitherRail` provides the sidebar's collapsed context so
  `DitherSidebarItem` children fold automatically; `DitherConsole` follow-mode
  pins the newest line and its caret stills under reduced motion. A page
  holds one main: `DitherShell`'s content is the main, and a plain block
  (the same nodes, moved) when the shell stands inside a page's own main;
  `DitherSidebar`'s and `DitherRail`'s item lists are navigation landmarks
  named by their `label`, as `DitherNavMenu` is by its own. Docs live in
  `packages/site/src/pages/docs/components/`.
- `navigation.ts` holds what the navigation family computes and paints
  for the layer (`pageList` and `turnPage`, the sidebar item's rail,
  the nav menu's underline, the preview rail's ticks); `player.ts` what
  `DitherVideoPlayer` does to its media element (play, volume, seeking,
  rates, fullscreen, the time label, `playerKey` for its keyboard).
- The pickers' rules are the engine's, never the layer's: `pick.ts`
  (`filterByQuery`, the one filter every picker types into; the command
  list's groups, a tag's commit, an @-mention's detection and insertion,
  a scrubbed number's snap, a cascade's levels), `calendar.ts` (ISO days
  and months in local time, the Monday-first grid, where each key moves
  the day or the month), `color-pick.ts` (the colour picker's plane, strip
  and keys over the palette's HSV) and `choices.ts` (the language and font
  lists); `DitherSelect.css` and `FileInput.css` are their stylesheets.
- `gesture.ts` owns swipe math (Apple-style `project`, `rubberband`,
  `velocityFrom`) — any swipeable surface (drawer, sheet, future carousels)
  uses these, never re-derives them. Gesture rules: 1:1 tracking with
  setPointerCapture, rubber-band against the dismiss direction, velocity sign
  decides a flick, projection decides a slow drag.
- `place.ts` owns where a floating panel opened at a point stands
  (`inView`: moved in to stay 8px inside the view, never off it);
  `DitherContextMenu` and the site's own context menu use it
  (`tests/place.spec.ts`).
- All primary canvas contexts must be created with `{ willReadFrequently: true }`
  because the kit uses `putImageData` for bulk pixel writes. Bloom canvases omit
  the flag (they only use `drawImage`).
- Standalone components must defer their initial `getBoundingClientRect()` to
  `requestAnimationFrame` to avoid a forced reflow when
  many components mount simultaneously.
- The disclosure surfaces' side rail (`DitherAccordion`,
  `DitherCollapsible`, `DitherToaster`) is one painter, `paintRail`
  (`engine/rail.ts`).
- A canvas painted cell by cell writes a raster and uploads it once: a
  RasterBuffer + `putRasterBuffer` (the spinner's loop), or `cellCanvas(ctx, cols, rows)` (`raster.ts`), whose `cell` /
  `rect` lay exactly the pixel an `rgb()` fillStyle and a 1x1 `fillRect`
  over the cleared canvas leave (unpremultiplied, source-over on a second
  write) and whose `flush` puts it, one raster and ImageData per context.
  Never a fillStyle string and a `fillRect` per cell: measured 13-100x
  slower. Draws over the cells (a bloom `drawImage`) come after `flush`.
- A loop skips a frame its dither cannot change: the skeleton paints only
  when the count of matrix thresholds its density clears moves (at most 17
  frames), the indeterminate progress only when its band steps (every
  50ms).
- `control.ts` is the internal source for native-control geometry, focus rings,
  disabled states and elevated popovers; `src/svelte/runtime/field.svelte.ts` holds the
  `DitherField` context. Inputs, textarea,
  select, number field, button, checkbox, switch, and modal controls reuse it;
  keep native elements and public component APIs rather than adding a base class.
- `DitherPressable` (`primitives/Pressable.svelte`) looks like a button out of the box:
  `variant` `solid` (ink on the page, the default), `outline`, `ghost`, its
  ring `CONTROL_BUTTON`'s, a 40px mono key; `plain` is the bare base (only
  the press), for a caller that draws every pixel. A caller's class still
  wins (`cn`). A screen's cell takes it like any registry component, so a
  screen's button reads as one.
- `DitherField` supplies generated control/help IDs and error state to compatible
  descendants. Explicit consumer `id`, `aria-describedby`, and invalid props win.
  Its label carries an id of its own (`labelId` in the context), so a
  control that is a button (`DitherInlineEdit`'s view) is named by the label
  and its own text. An invalid field's edge is its style, which no focus
  class outranks: it wears `CONTROL_INVALID` (a ring in the ring ink), so it
  still shows focus.
- The keyboard is never held: Tab moves on from every control, and every
  trap and field reads Tab through `isTab` (`engine/keys.ts`: WebKitGTK
  names Shift+Tab "Unidentified", its code still Tab). A keyboard path
  more than one component has lives there once: `menuKeys` (a menu's
  arrows and Escape: `DitherMenu`, `DitherContextMenu`, `DitherMenubar`),
  `trapKeys` over `focusablesIn` (a modal's Escape and Tab trap:
  `DitherDialog`, `DitherAlertDialog`, `CenterMorphModal`; `FOCUSABLE` is
  `DitherFocusScope`'s too), `rovingKeys` / `nextEnabled` (a group's
  arrows past disabled options: `DitherRadioGroup`, `DitherToggleGroup`,
  `DitherSelect`, `DitherCombobox`) and `sliderKeys` (`DitherKnob`,
  `DitherScrubInput`); `tests/keys.spec.ts`. A field that
  takes Tab for itself (`DitherCodeInput`'s indent) lets go on Escape, the
  next Tab moving on; `DitherHotkeyInput` never records a bare Tab; a
  suggestion list opens on what moves the caret, never on Tab arriving
  (`DitherMentionInput`). A popup opens on a press, never on focus, takes
  focus in, and hands it back to its key on Escape or a pick
  (`DitherDatePicker`). `DitherHeading`'s `level` is its place in the
  outline and `size` (default the level) the step it is drawn at, so the
  outline never skips a level for a look. A refused `play()` (a source the
  browser cannot play, autoplay rules) throws nothing.
- Respect `prefers-reduced-motion` inside the kit (see
  `pixelPrefersReducedMotion` / `prefersReducedMotion`) — consumers must not
  need to opt in.
- Text and targets hold WCAG AA in both themes, measured on the rendered
  page. No readable text fades under 4.5:1: `faint` tones share the muted
  ink; a field's placeholder takes ONE token, `--placeholder`, in every
  control (`placeholder:text-placeholder`, the
  `--color-placeholder` map in `kit.css` and the site's
  stylesheet, `base.css`'s `::placeholder`; unset, the muted ink). Each
  theme sets it in the muted ink's hue, as dim as AA allows in a field (the
  page at 60% over any ground, 4.6:1 at worst, under 5:1 on the page): the
  kit's two, the site's light, the docs' and the landing's darks; a theme that moves its muted ink or grounds
  re-picks it. `packages/site/tests/placeholder.spec.ts` and
  `theme-contrast.spec.ts`
  hold every one; and only `aria-hidden` separators and the wheel picker's masked edge
  rows keep a fade. The light `--swatch-*` inks clear 5:1 on white. A label
  on a dithered fill (badge, button, toggle, toggle group) reads at AA by
  one rule, `labelFill(fill, variant, storage, matrix)`
  (`src/engine/label-fill.ts`), which picks the fill's tone and the label's
  ink together: the fill's cells under the label's line box at every size
  the kit's labelled fills stand at (`LABEL_SIZES`), read as the page shows
  them (their mean in linear light over each theme's darkest and lightest
  ground, `LABEL_GROUNDS`), must give the light theme's ink 4.5:1 and, on
  the dark grounds, the theme's own ink (as dim as the docs' bone) or black
  4.5:1, the one that reads better (`darkInk`: pure black on a bright fill);
  a fill that sits between the inks, too bright for the light ink and too
  dark for black, prints at the tone nearest the fill as drawn that reaches
  it, a hundredth at a time either way (the green gradient badge lifts to
  1.05 and takes black, the grey solid button dims to 0.81). The cells are
  read in bytes as a browser lays them over the page (the colour scaled by
  its alpha byte, then the page, each rounded) and a byte toward the ink,
  as an engine that rounds the other way shows them, so the page holds AA
  in every engine. The tone scales every cell's alpha. The badge and the
  toggle store straight alpha (a pastel on light, a glow on dark), the
  button its colour scaled by alpha (`"premultiplied"`), both from
  `labelAlpha`, the one rest formula; all four print as tone classes (the
  next bullet), cell for cell what the raster forms paint,
  `renderLabelFill` and `renderDitherButton` (`precompile.ts`), which stay
  for packaging. `tests/label-fill.spec.ts` measures every colour,
  variant, seed and size of the three in both themes.
- The dither as class names: a 4x4 matrix holds 17 tones, so every print
  screen's tones are 17 tiles (`src/engine/tone.ts`). `src/engine/tones.css`
  is written from it (never by hand: `npx rs test -u
  packages/dither-kit/tests/tones.spec.ts`): each tile once on the root,
  `--dk-t-<screen>-<level>`, a class per tile, `dk-tone-<screen>-<level>`,
  that prints its lit cells through a mask in `--dk-tone-ink` (else the
  text colour) at `--dk-cell` (2px), shifted `--dk-tone-x`/`--dk-tone-y`
  cells, `dk-tone` for a tile in `--dk-tone-tile`, and the modifiers
  `dk-tone-gaps` (the unlit cells) and `dk-tone-hatch` (the hatched fill's
  gaps left out); `tonePatterns(cell)` is the same set as SVG `<pattern>`s.
  A seeded matrix is jittered, not shifted (`screenMatrix`): `matchTone`
  names its cells by a screen's tile and shift where one makes them, else
  they are the layer's own tile, inline. A labelled fill (button, badge,
  toggle, toggle group) is `labelPaint(fill, variant, storage, matrix,
  rows, intensity)`: its layers (the lit cells' tone and, hatched, the
  unlit cells' in their 0.4 ink) and its 1-cell edge, laid on the cells
  (straight) or in their place (premultiplied, the cells clipped inside
  it), rendered by `LabelFill` on the server: no canvas, no paint. The
  gradient's density runs down its rows, which no tile holds and no
  stylesheet can count (the rows are the box's height in cells, known only
  after layout; an SVG dither filter measured 0-47% of cells right in
  WebKit): its cells are an image four cells wide and its rows tall,
  `rasterSrc`'s PNG (`png.ts`), laid in square cells from the top
  (`--dk-rows`), the last row cut where the box ends, never stretched:
  every cell is the unit at any height (DESIGN.md). Its rows are
  `labelRows(height, cell)` (whole cells, rounded up): written at render
  for the component's height at rest (the badge 20px, its label's line
  pinned to 16px; the toggle 30px inside its border, an 18px line; the
  button 40px, its `min-h-10`), then for the height the fill's own
  observer reports (`watchSize`, every fill, so a variant changed in place
  to the gradient prints as a fresh mount does; no layout read, no
  paint), so a taller key (the landing's `min-h-12`) prints 24 rows. Until
  that report a box taller than its rows at rest stretches them to its
  foot (`max(100%, rows)`), never an empty band. Tone layers repeat and
  need no rows. The edge is one cell wide on the box's border, so where a
  cell does not divide the box (a 3px cell in 40px) it frames the cut
  last row. The button's hover and press (intensity 1 and 1.5) are paints of
  their own in `-1`/`-2` custom properties, which `engine/fill-layers.css` steps
  to on `:hover` and `:active` (not disabled, not under reduced motion,
  not `renderMode="static"`): tone to tone, never a fade.
  `tests/tones.spec.ts` holds the stylesheet to the screens, every tile's
  cells, `matchTone`, and every labelled fill's layers to its raster byte
  for byte (the straight edge laid over a cell a byte of alpha off, as it
  rounds twice).
  Every target is 24px or spaced per WCAG 2.5.8: a legend key is a label
  unless clickable, then a button with a 24px hit (`-my-1 py-1`); a slider
  thumb is a 24px box around its 12px mark on a 24px track (`-my-1 h-6`);
  the preview rail's pitch is 24px; radio rows are `min-h-6`. A focusable
  surface (`DitherWorld`) draws its own inset ring as a last child on
  keyboard focus: an outline sits under its canvases, and its well clips
  an outer one.
- Canvas visibility defaults to paused until IntersectionObserver reports the
  element visible; do not start a canvas loop optimistically before the
  first visibility observation. The IO callback must record the element as
  visible before calling `onWake` so `schedule()` sees the correct state,
  and reads the NEWEST entry it is handed (`latestEntry`,
  `engine/visibility.ts`; every observer of one element in the kit does):
  Chromium hands one callback an entry per change, oldest first, so a
  canvas observed at 0x0 and sized a moment later arrives as [out, in]
  (`tests/surface-loop.spec.ts`).
- `precompile.ts` must remain browser/SSR safe: it returns raw RGBA buffers and
  must not import a framework, DOM APIs, or a server-specific image encoder. Consumers
  own caching and invalidation of packaged assets.
- A frame known at render is an image, not a canvas: `png.ts` (`pngBytes`,
  `rasterSrc`, in `api.ts`; the one `crc32`, the site's zip's too, and the
  encoder the site's icons are written with) writes a raster synchronously, in any runtime, as a
  PNG at one pixel a cell (indexed with tRNS up to 256 colours, RGBA past
  them; inflating to the raster's exact bytes, `tests/png.spec.ts`), and
  the component renders it as an `<img>` scaled `image-rendering:
  pixelated` (every engine at the floor takes it, so no `crisp-edges`
  fallback is written) in its render, so a server render carries it, it
  shows with scripts off, and no canvas, no `devicePixelRatio` read and no
  repaint follows a change of pixel density (a zoom, another monitor). A
  static `DitherSpinner` (its first frame) and a `DitherAvatar` with
  `animate={false}` (its whole frame) are such images, bloom layer
  included (the same source under the glow's filter); `cellWriter`
  (`raster.ts`) is `cellCanvas`'s cell and rect over a raster of one's
  own, so the image holds the bytes the canvas showed. A surface whose
  frame depends on its laid-out box (a gradient, a poster, every
  background on the surface loop, whose cell count is the box over
  `cell / dpr`) or on time stays a canvas: its grid is not known until
  the page lays it out.
- Such a canvas still shows its dither at first paint on a built page: the
  site's post-build bakes the frame the engine painted into it as its
  background (`packages/tasks/src/bake-frames.ts`). `baked.ts` is the
  runtime's half: the canvas carries `data-dk-baked="s:<id>"` (its settled
  frame) or `"f:<id>"` (its first); `putRasterBuffer`, the one upload of
  every raster surface (`cellCanvas` included), takes it off
  (`releaseBaked`) in the call that puts the canvas's own pixels, so the
  same pixels replace it and nothing shows twice; `bakedSettled(canvas)`
  starts a surface whose frame the bake shows with its entrance played
  (`DitherAvatar`), so its first paint is the bake's own bytes; a chart is
  no canvas, and its print's PNG carries `PRINT_ATTR` so the build can
  write it beside the page. A canvas drawn any other way
  (`drawImage`, `fillRect`, a GL context) is never baked. Nothing in the
  kit writes the attribute (`tests/baked.spec.ts`).
- `precompiled` replaces only the dither plot/surface image; surrounding chart
  composition remains available. `renderMode="static"` disables animation and
  resize observation for standalone surfaces, auto-uses lower backing-resolution
  caps (`STATIC_DEFAULT_MAX_COLS=320`, `STATIC_DEFAULT_MAX_ROWS=200`) unless
  `maxCols`/`maxRows` props override, and defers initial paint through
  `requestIdleCallback` (with `setTimeout` fallback) so decorative gradients
  never block first contentful paint. Live mode uses `DEFAULT_MAX_COLS=960`,
  `DEFAULT_MAX_ROWS=600` and paints immediately via `setTimeout(0)`.
  `maxCols`/`maxRows` are configurable props on DitherGradient and
  DitherImage for per-instance tuning; the button's `renderMode="static"`
  only holds its fill at rest.
- Chart composition: root provides context (`cartesian-root` / `polar-root`),
  children register series via contexts as they are made (`createComputed`,
  so a server render's print reads them). Props are declared with explicit
  runtime defaults.
- Charts are SVG: a chart with its data prints on the server, no canvas
  and no script needed to see it. `engine/chart-svg.ts` paints each
  family's resting frame (no hover, the entrance done, the sparkles
  apart) into a raster with the same thresholds, alphas and blends the
  canvas loops used, and `printMarkup` writes each group of it (the
  whole print, or a bar's or a slice's cells: `rasterInks`' owner map,
  each its own mark) in the shorter of two exact forms, laid in a viewBox
  of the backing's cells over the plot (`preserveAspectRatio="none"`):
  its inks as paths (`rasterInks`: one a distinct RGBA, the cell's stored
  bytes as the colour, its alpha byte as the opacity, each row's runs a
  1-unit stroke, `crispEdges`) or its cells as a PNG at a pixel a cell
  (`png.ts`) in an `<image>` over the WHOLE frame (`groupRaster`: a crop
  at a fractional pixel resamples its edges, 93% of a bar chart's pixels
  in Chromium at an odd size). A gradient holds hundreds of inks, so the
  PNG wins, 4 to 8 times shorter; a fill of few inks keeps its paths.
  The PNG's `<image>` carries `PRINT_ATTR` (`engine/baked.ts`): the
  site's build moves a chart's prints that pass 1.5 kB together out of
  the page into files
  (`packages/tasks/src/bake-frames.ts`, `bakePrints`), so a prerendered
  chart's HTML is its markup and words; a chart drawn with no build (the
  Studio, the docs' Run) keeps its data URI. Its sparkles and an area or
  line chart's marks are one markup string too (`sparklesMarkup`; the
  marks' words through `escapeXml`): as elements each carried a
  hydration key.
  Either is cell for cell the canvas, every family, and pixel for pixel
  in Chromium at 1x and 2x and in Gecko at 1x (measured at even and odd
  sizes). Tone patterns (`<pattern>` Bayer levels) were measured and not
  taken: a fill's alpha ramps cell by cell, so 16 tones hold 7 to 49% of
  a chart's cells. The root's one `<svg>` (`charts/runtime/ChartLayers.svelte`) is named
  for the chart and its series (`chartName`: `role="group"`, a `<title>`),
  sized to the measured box, or before a measure to `CHART_FALLBACK`
  (600x240, polar 320x320) scaled into the box; axes, ring labels and
  values are `<text>`, the legend HTML (its keys are buttons). A mark
  (a data index, a bar, a slice, a radar axis; `role="img"`, named by its
  heading and values, `headingOf`: the row's first text outside the
  series) shows its crosshair cells and its values under `:hover` or
  `data-marked` (`markerIndex`), none while a composed `<Tooltip>` shows
  them (`data-tooltip`), none on a chart that is not `interactive`. The
  motion is `engine/chart.css`'s, every keyframe `dk-*` (the kit clock
  holds it at a directed moment like the rest of the kit's CSS motion;
  `tests/css-motion.spec.ts` reads every stylesheet of the Svelte layer and the engine):
  the entrance (`data-enter`, timed by `--dk-chart-duration`/`-delay`/
  `-ease` from the root's props, `cssEasing`): a clip sweep (reversed
  where the seed reverses it), bars growing from their base in the
  stagger's wave, the pie's arc mask going round, the radar scaling out
  of its centre, dots after it. It plays the first time the chart comes
  on screen: until the runtime sets `data-in-view` (`watchVisibility`,
  once) the entrance holds at its first frame; it is declared under
  `@media (scripting: enabled) and (prefers-reduced-motion:
  no-preference)`, so without a script, in a browser older than that
  query, or under reduced motion the chart stands shown. Then the lift
  (`data-lift`, an alpha slope filter), bars fading under another's
  hover, a slice popping along its middle, the bloom (an SVG filter of the
  same blur, brightness and saturation, `bloomOf`) and the sparkles'
  twinkle (off under reduced motion). A replay or new data remounts the
  `<svg>`, so the entrance runs again (at once: the chart was seen);
  `entranceDone` (the active dot) lands on the entrance's `animationend`,
  at once without one. Pinned by `tests/chart-svg.spec.ts` (the inks draw
  back the raster byte for byte, each cell in its owner's group; each
  group in its shorter form; a new screen, new inks),
  `tests/svelte/charts.spec.ts` and the chart case of
  `packages/site/tests/site/css-motion.spec.ts` (bars grown to the
  directed moment's share, and held below the fold until scrolled to).
- A component's props type is the one description of its props: the
  docs' API tables print it (`packages/site/build/props.ts`), the Studio's
  registry is held to it, and a reader copying the kit reads it in their
  editor. Each prop the docs show differently from its declared type
  carries `@docs <the type as a reader reads it, with its note>`; one
  whose default the component's `$props()` destructuring does not say (or
  says otherwise for the docs: `seed / blue`) carries `@default <value>`
  (`none` for no default); an `@` in a tag is escaped, `\@container`.
  A new prop, an edited type or a changed default reaches its table with
  no other edit; the order of a props type is its table's order.

## Work Guidance

- New UI motion is a class name: a transition or `dk-*` keyframes in the
  component's stylesheet, state as an attribute, reduced motion in the
  stylesheet; the clock holds it with nothing more. Only a canvas runs
  frames.
- A new time-driven canvas subscribes to the clock: paint the moment on
  seek, request no frames while directed, resume on release, and show what
  its inputs and that moment give (the paint law). One that changes on a
  cadence takes its moment from `useKitTime`, never a timer.

## Verification

- `npm run typecheck` at the root (the one type program, which holds the
  engine and every layer, `svelte-check` the `.svelte` files) must stay
  green; the engine's specs (`tests/*.spec.ts`) run with `npx rs test` at
  the root, the components' (`tests/svelte/`) with `npm test` here, on
  Vitest (jsdom, `vitest.config.ts`). Each component spec holds the
  Svelte layer to the recorded reference
  (`tests/svelte/reference/<spec>.json`, the Parity bullet above): the
  same markup, the same uploaded bytes, the same answers to the same
  events. `backgrounds.spec.ts` plays each background through the same
  scenarios: live frames, seeded, a held frame reprinted on a new prop,
  paused and let go, a moving pointer, the pointer turned off and on, a
  printer's screen, stop-motion, a precompiled image.
- The Threlte engine against the engine's WebGL pass needs a real
  WebGL2, so jsdom cannot hold it: checked by hand in Chromium
  (SwiftShader) on the sample worlds, a 50k-triangle mesh with uvs and
  face colours, with and without grain: the same target cell for cell and
  the same painted bytes; `tests/svelte/world.spec.ts` holds the CPU engine
  and the markup.
- WebAssembly: `tests/wasm.spec.ts` holds both routines to the
  TypeScript they replaced (kept there as the oracle) on the same images
  and settings, every screen and seed, byte for byte, and fails when
  `dither-wasm.ts` was not built from the `dither.odin` beside it.
- Visual: at the root, `npm run build && npm run preview` and eyeball the
  `/docs/` previews.
- Tone classes: `tests/tones.spec.ts` (the generated stylesheet, every
  tile, `matchTone`, each labelled fill's layers against its raster); the
  labelled fills' component cases in `tests/svelte/controls.spec.ts`.
- Print screens: `tests/screens.spec.ts` (each screen a permutation, the
  seeded jitter equal to Bayer's), the screened scenarios of
  `tests/svelte/backgrounds.spec.ts` and `tests/svelte/surfaces.spec.ts`
  (a `DitherScreen` reaching a surface), `tests/chart-svg.spec.ts` (each
  chart family's print takes a new matrix and keeps the same one) and the
  `DitherScreen` cases of `tests/svelte/charts.spec.ts`; the poster:
  `tests/poster.spec.ts`.
- Painting at memory speed: `tests/paint-limits.spec.ts` pins `cellCanvas`
  to the fillRect pixel, the noise cache to the plain hashes, and the
  engines that paint a run or a row at once (`paintPoster`'s column runs,
  `renderDitherGradient`'s repeated rows, `paintColumn`'s hoisted
  thresholds, the auroras' per-column edges) to the per-cell walk they
  replaced, byte for byte. A speed-up to a paint path keeps its bytes and
  adds its reference there.
- Benchmarks, in `benches/`, run by hand and never part of a build or a
  spec: `npm run bench` times the engine's hot paths in Node
  (`node-bench.mts`, whose last section profiles one frame of each path
  in `engine-cases.mts`: fixed inputs that return what they painted, so
  the same cases hash as an output oracle before and after a change;
  `resolve-ts.mts` is the resolve hook that gives the
  kit's extensionless imports their `.ts` under Node's own TypeScript);
  `npm run bench:browser` (`browser-bench.mts`, its page
  `browser-bench-page.svelte.ts`) bundles the page in memory, mounts the Svelte
  components in headless Chromium (`CHROME_PATH`, else playwright-core's)
  over the built `kit/dither-kit.css` (the site build's, or a path given)
  and prints the root README's tables. A figure in the README is replaced
  only by a run, with its machine, browser and date beside it.
- Determinism: on the built site, `/play/#doc=…` driven by synthetic
  `hf-seek` events must give identical bytes for identical times, in any
  order, and request no animation frames while directed.

## Child DOX Index

- none (the layers are folders of this one contract)

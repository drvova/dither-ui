# dither-kit-svelte

## Purpose

The kit's components in Svelte 5: the port of `@dither-ui/kit`'s Solid
layer, written by hand over the same engine, so a component prints the
same bytes in either layer. While the port runs, the Solid layer stays the
product the site ships and documents; a component lands here only with a
spec that holds it to its Solid twin. Paths here are from this package's
root.

## Ownership

- `src/`: one `.svelte` per ported component, exported from `src/index.ts`
  with its `<Name>Props` (the engine's options for it through
  `Classed<Options>`, `runtime/props.ts`) and the engine's public API
  handed on whole; `src/runtime/`: the layer's bindings
  (`screen.svelte.ts`: the print screen as context, `provideScreen`,
  `useScreen`, `useDitherMatrix`, and `DitherScreenProps`;
  `surface.svelte.ts`: `useDitherBackground`, the engine's surface loop
  bound to a component's life; `in-view.svelte.ts`: `useInviewLoop`;
  `visibility.svelte.ts`: `useCanvasVisibility`; `kit-time.svelte.ts`:
  `useKitTime`; `field.svelte.ts`: `provideField`/`useField`;
  `toast.svelte.ts`: the toast store; `style.ts`: `styleOf`, a style
  object written as the Solid twin's as a `style` attribute; `Presence.svelte`: CSS enter and
  leave, its child handed an attachment for the element that moves;
  `LabelFill.svelte`: a labelled fill printed by
  `@dither-ui/kit/engine/fill-layers.css`); one folder a family beside
  them (`typography/`, ...), each with a `props.ts` holding its props
  types; `src/backgrounds/`: the generative
  backgrounds, each a spec (`<name>.ts`: its props, defaults, cell, grid
  cap, the params it derives, what restarts it and its paint) and a
  one-line `<Name>.svelte` handing that spec to `Background.svelte`, the
  one binding every background shares (`spec.ts` the contract).
  Ported: `DitherImage`, `DitherScreen`, and 57 backgrounds (Aurora,
  Balatro, Ballpit, Beams, Circuit, ColorBends, Cubes, DarkVeil, Dither,
  DitherPoster, DotField, DotGrid, EvilEye, FaultyTerminal, Ferrofluid,
  FloatingLines, FlowField, Galaxy, GradientBlinds, Grainient,
  GridDistortion, GridMotion, GridScan, HeatTrail (its own component: it
  prints under a hand), Hyperspeed, Iridescence, LaserFlow,
  LetterGlitch, LightPillar, LightRays, Lightfall, Lightning, LineWaves,
  LiquidChrome, LiquidEther, MetaBalls, MetallicPaint, Noise, Orb,
  Particles, PixelBlast, PixelSnow, Plasma, PlasmaWave, Prism,
  PrismaticBurst, RadarSweep, Ribbons, RippleGrid, ShapeBlur, ShapeGrid,
  SideRays, Silk, SoftAurora, Strands, Threads, Waves), `DitherWorld`,
  `DitherShader`, the navigation family, the overlays family and the
  pickers family.
- `src/world/`: `DitherWorld`, the Solid twin's logic over the same
  engine, its GPU engine on Threlte (`ThrelteRaster.svelte` inside the
  canvas `WorldGpuHost.svelte` makes, `createThrelteWorldGpu` in
  `threlte-gpu.ts`): the engine's raster shaders as three.js materials,
  drawn into a two-attachment render target and read back through the
  engine's `unpackRaster`. three.js and Threlte load only when a world
  first asks for the GPU, the canvas is mounted into a box never in the
  page, Threlte's own frame loop is off (each raster renders when the
  world's surface loop asks), and a held frame the CPU printed meanwhile
  prints again once the engine stands.
- `src/shader/`: `DitherShader`, the engine's `shader-pass.ts` (its source
  and its GPU half on `gl.ts`) bound to the component's life, its
  surface handed to `ref`.
- `src/navigation/`: `DitherSidebar` (with `DitherSidebarGroup`,
  `DitherSidebarItem`, `DitherSidebarSub`), `DitherRail`,
  `DitherNavMenu`, `DitherPagination`, `DitherVideoPlayer` and
  `PreviewRail`; the sidebar or rail tells its items whether they fold
  through one context (`context.ts`); what they compute and paint is the
  engine's `navigation.ts` and `player.ts`.
- `src/overlays/`: the dialogs (`DitherDialog`, `DitherAlertDialog`,
  `CenterMorphModal`), `DitherDrawer` and `DitherDrawerIndent` (the
  nested-drawer channel a context, `drawer.ts`), the menus
  (`DitherMenu`, `DitherMenubar`, `DitherContextMenu`), `DitherPopover`,
  `DitherTooltip`, `DitherPreviewCard`, `EllipsisTooltip`,
  `DitherToaster` (over `runtime/toast.svelte.ts`), `NotificationStack`,
  `WalletCard` and `Crosshair`; each in a portal where its twin is,
  listening natively where its twin does, its stylesheet the engine's
  `<Name>.css` and what it computes the engine's `drawer.ts`,
  `notification-stack.ts`, `wallet.ts` and `keys.ts`.
- `src/pickers/`: `DitherSelect`, `DitherCombobox`, `DitherAutocomplete`,
  `DitherCommand` (in a portal, as its twin), `CascadeSelect`, `ListBox`,
  `TransferList`, `LanguageSelect`, `MultiSelect`, `TagInput`,
  `MentionInput`, `KeyValueInput`, `ScrubInput`, `SearchInput`,
  `FileInput`, `ColorPicker`, `FontPicker`, `IconPicker`, `SignaturePad`,
  `Calendar`, `DatePicker` and `MonthPicker`; `Option` is the controls
  family's own; what they filter, snap, step and convert is the engine's
  `pick.ts`, `calendar.ts`, `color-pick.ts` and `choices.ts`, their
  stylesheets its `DitherSelect.css` and `FileInput.css`.
- `tests/svelte/`: the component specs (Vitest, jsdom), each with the
  Solid twin's cases and a case mounting both layers on the same input
  that must render the same markup and upload the same bytes;
  `tests/support/parity.ts`: the one harness that mounts a component in
  either layer the same way and reads what it rendered.
- Does not own behaviour: what a component prints, its props' meaning and
  its runtime (when it loads, repaints, restarts) are the kit's engine
  (`@dither-ui/kit/engine/<file>.ts`, e.g. `image.ts`), shared with the
  Solid layer (`packages/dither-kit/AGENTS.md`).

## Local Contracts

- A component binds an engine core to its life and nothing more: props
  destructured from `$props()` (each its own signal, so one changing
  re-runs only what reads it), derived values `$derived`, the core mounted
  in `onMount` (its cleanup returned), handed new state in an `$effect`.
  A rule a component would write that the Solid twin also needs goes in
  the engine first, so the layers cannot drift.
- Imports the kit only by its name and only what its `exports` declare
  (`@dither-ui/kit/engine`, `@dither-ui/kit/engine/<file>.ts`,
  `@dither-ui/kit/tailwind/lib.ts`); the Solid layer
  (`@dither-ui/kit/solid/<Name>.tsx`) and the kit's test browser
  (`@dither-ui/kit/testing/<file>`) only in `tests/`
  (`tests/workspace.spec.ts` at the root reads `.svelte` files too).
- A new background is a spec and a one-line component: what differs
  between backgrounds (params, cell, restart keys, paint) lives in its
  spec; how a background mounts, holds, reprints, pauses and restarts
  lives once in `Background.svelte` and `useDitherBackground`. A spec
  that follows the pointer says when (`pointer.follows`) and how slowly
  (`pointer.dampening`); `Background.svelte` owns the window listener and
  the easing. A background whose props name its pause, pixel ratio or
  clock speed otherwise says so in its spec (`paused`, `dpr`,
  `timeScale`, `staticClock`), and one styled otherwise than by its blend
  on the art its `styles` (wrapper and art).
- `src/index.ts` exports every component under its Solid index name
  (`DitherAurora`, `DitherRadar` for `RadarSweep`, ...) with the same
  values and types beside it, so the switch-over is a drop-in.
- `useDitherBackground` restarts, repaints and pauses on a new VALUE, never
  on a source merely told it changed (a list compared item for item), as
  the Solid layer's signals do.
- A component's stylesheet and every rule it computes (paint, timing,
  keys, input, geometry) are the engine's, imported by name
  (`@dither-ui/kit/engine/<Name>.css`, `@dither-ui/kit/engine/<file>.ts`),
  never copied into this layer; a rule found in both layers moves into
  the engine first. Only a class table a component styles itself by is
  copied verbatim from its Solid twin (the StyleX twin is generated from
  the Solid file's own literals, so it cannot move until the Solid layer
  goes); its parity spec pins the copy.
- A props type a reader imports is exported from a `.ts` module, never
  from a `.svelte` file's module script: `tsc` reads a `.svelte` import
  as svelte's ambient module and sees no named exports.

## Work Guidance

## Verification

- `npm test -w @dither-ui/kit-svelte` (Vitest): the component specs,
  parity with the Solid layer included (`backgrounds.spec.ts` plays each
  background in both layers through the same scenarios: live frames,
  seeded, a held frame reprinted on a new prop, paused and let go, a
  moving pointer, the pointer turned off and on, a printer's screen,
  stop-motion, a precompiled image).
- The Threlte engine against the engine's WebGL pass needs a real
  WebGL2, so jsdom cannot hold it: checked by hand in Chromium
  (SwiftShader) on the sample worlds, a 50k-triangle mesh with uvs and
  face colours, with and without grain: the same target cell for cell and
  the same painted bytes; the world spec holds the CPU engine and the
  markup.
- `npm run typecheck` at the root: `tsc`, then `svelte-check` over the
  `.svelte` files.

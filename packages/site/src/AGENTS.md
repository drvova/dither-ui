# src — site + studio app

## Purpose

The dither-ui.com site (landing, docs) and the studio editor, built on the
kit (the `@dither-ui/kit` package). Feature-Sliced Design (FSD) layering.

The app's source is this one tree, read through `@/`. A slice holds its
framework-free modules (models, pure logic, tables, stylesheets, fonts)
and its Solid components and Solid-bound modules (stores, hooks, the
agent client) side by side: a slice's component is beside the model it
stands on (`widgets/workbench/model/` beside
`widgets/workbench/Workbench.tsx`). A path written from a layer
(`features/agent/protocol.ts`, `pages/docs/DemoCard.tsx`) is under this
folder. A framework-free module imports no Solid and touches no DOM at
load, so the workspace's `rs test` can import it (its specs are
`../tests/*.spec.ts`); it takes the kit's values from `@dither-ui/kit/engine`,
never from `@dither-ui/kit`, whose index is the components. Where a
framework-free module and its Solid binding would share a name, each has
its own (`widgets/source/model/snippet.ts` and `widgets/source/model/files.ts`):
no file re-exports another to stand in its place. The SolidStart package
around this tree (entries, routes, the build, how Solid is written) is
`../AGENTS.md`'s.

## Ownership

- `app/` — global styles/tokens and every motion of the site's own
  (`styles.css`), the site on paper
  (`print.css`, imported after it by `app.css`: ink on white whatever the
  theme, the header, rails and keys off, links' addresses shown, the
  scroll scenes settled and the pinned runs as tall as their stage; its
  tokens held to the landing's by `tests/design-doc.spec.ts`), what the
  page transition needs in a head (`page-reveal.ts`), the wait for the
  page's stylesheets before
  the app mounts (`sheets-ready.ts`), the install surface (`install-files.ts`)
  and the Studio's service worker (`sw.ts`, its rules in `offline.ts`).
  The template, the hooks and the routes stand at the tree's top
  (`app.html`, `app.css`, `hooks.server.ts`, `hooks.client.ts`,
  `routes/`).
- `pages/` — landing, docs, studio, play (see `pages/AGENTS.md`).
- `widgets/` — the site's one `site-header` (the landing's and the docs'
  capsule, a page's tools in its slot, the menu's bottom sheet of tone
  bands under lg; see `pages/AGENTS.md`, Header), the docs previews' and the Studio canvas's `workbench` (inspect, measure,
  annotate, capture; see `widgets/workbench/AGENTS.md`) and `source` (the
  preview's files, edited and run in the page; see
  `widgets/source/AGENTS.md`) and the studio
  panels: toolbar (the title bar and the canvas bar), layer-tree,
  inspector (`Inspector.tsx` is only the frame around a panel: the
  selection's name and kind, the lock; `panels/` holds one panel a file,
  picked through `LAYER_PANELS` by the layer's kind and, for the frame
  itself, `WIDGET_PANELS` by its widget's kind, both exhaustive records so
  a kind without a panel is a type error, held by `tests/site/panels.spec.ts`;
  `ui/` the rows, keys and editors the panels share), canvas,
  frame-renderer (a frame as drawn wherever it stands, the canvas, the
  player, a reel's clip: `FrameRenderer`, a reel or `StillFrame`, its chart
  (`ChartRenderer`) or its widget (`WidgetRenderer`, a screen's cells
  `ScreenRenderer`); `ReelRenderer`, a reel's clips on the kit clock, a
  film's camera, callouts and chapter band), data-editor, agent
  (the composer / harness control plane: `AgentPanel.svelte` wires the
  session and lays it out; `bridge.svelte.ts` finds, opens and closes the
  bridge, `approvals.svelte.ts` asks and settles the permission prompts
  (both runes modules, beside the panel); `props.ts` holds the parts'
  contracts (the panel's and the composer's APIs, the draft, an edit, the
  trays and their changes bar); `ui/` draws the thread's entries, the
  composer (`Composer.svelte`, its menus `ComposerMenus.svelte`) and the
  trays over the input (`TurnTrays.svelte`, the changes bar
  `ChangesBar.svelte`);
  `model/` is framework-free: the session's states and the fold of the
  harness's events (`session.ts`), the changes bar (`changes.ts`), the
  composer's menus (and the share of its props they take, `HarnessMenus`),
  recall, queue and keys (`composer.ts`), and the
  readings of the thread, the reply's prose and the tool steps in words).
- `features/` — user actions: keyboard (shortcuts +
  ShortcutsHelp overlay), persistence (localStorage hydrate/autosave,
  projects created, switched, renamed, duplicated (`duplicateProject`:
  the work, not the chats, opened beside the original) and deleted (the
  last one's place taken by a new project under a new name; the page
  then forgets its chats, `forgetProject`)),
  export-code (the code dialog, its SVG keys over `entities/artboard`),
  export-image (the PNG download), export-video (the video
  dialog over `entities/video`), reel (the score preview, its audio opened
  in the click that asks for it, as iOS needs), pan-zoom (wheel, middle or Space drag, one finger on empty
  canvas pans, two fingers pinch about their midpoint; a second finger ends
  the first finger's drag with a `pointercancel`, a third starts nothing,
  and the pinch rebases on whichever pair remains; the canvas touch cases
  of `tests/site/render.spec.ts`;
  it reads `editor.viewport` at each use, never a kept copy, since loading
  a document, switching a project or centring a fresh frame replaces it;
  the pan-zoom cases of `tests/site/state.spec.ts`; the zoom keys, the canvas
  bar and the agent's
  `view` steer it through the editor's view functions, below),
  artboard-transform, agent (the Studio agent protocol, seeded evolution,
  the Studio tools and the ACP client behind the composer, and `handoff.ts`:
  the frames the canvas picks for the agent and the messages asked at the
  selection, which the canvas writes, the agent panel reads and the
  Studio page opens the panel for).
- `entities/` — domain stores: editor (selection/artboards, single source of
  truth; `model/document.ts`, the document's one shape: `DOCUMENT_KEYS`,
  `DocumentState`, `StudioDocument` and `parseDocument`, framework-free;
  `model/history.ts`, undo/redo over that state; `model/view.ts`, the canvas view: `zoomTo` about the stage's
  centre or a point, `zoomIn`/`zoomOut` by `ZOOM_STEP`, `actualSize`,
  `frame`/`fitAll`/`fitSelection` (never past 100%), and
  `startInspecting`/`stopInspecting` over `editor.inspecting`, during
  which every zoom holds), chart, widget (`SIMPLE_WIDGET_KINDS`, the one
  list of the kinds `createWidget` builds whole, its type
  `SimpleWidgetKind` and guard `isSimpleWidgetKind`, from its index; the
  artboard factory and the library's widget keys read it; `model/reel.ts`,
  the reel's and the film's pure timeline; `screenLayers`, a screen's rows
  and cells as the layer tree, the canvas and the SVG name them), artboard
  (`picture.ts`, a frame's drawn surface, `surfaceOf`, and its PNG,
  `artboardPng`; `vector.ts` and `svg.ts`, the frame as a layered SVG, and
  `svg-copy.ts`, that SVG copied or saved, see SVG below; `model/name.ts`,
  `fileBase`, the one way a frame's name becomes a file's; `code.ts`,
  the frame as code, its second entry), video (a frame as a HyperFrames composition: the builder,
  `composition.ts`, and what the dialog and the agent take from it,
  `video.ts`).
- `shared/fonts/` — the display face: `michroma-latin.woff2` (the Latin
  subset, self-hosted), its license `OFL.txt` (keep them together) and
  `display.css` (its `@font-face`, `font-display: swap`; the mono and
  Michroma set the statement on the same number of lines, so the swap
  shifts nothing).
- `shared/` — ui primitives (Segmented, NumberField, ColorField, CodeBlock,
  ContextMenu, ...; `ToolMark` over `marks.ts` — the real one-colour marks of
  npm, pnpm, Bun, Node, Svelte, Tailwind, CSS Modules, CSS, GitHub and
  the coding agents the bridge starts (keyed by its harness ids), from Simple
  Icons (CC0), LobeHub (MIT) and the tools' own site icons, paths verbatim,
  drawn from the site's sprite (below), so no page or script carries them;
  their owners' trademarks, shown only beside the tool's name, never restyled,
  dithered or put in the kit; `shared/ui` has no barrel: every part is
  imported by its file, its props type from `shared/ui/props.ts`;
  `Segmented` takes `labels` where an option's value is not how a reader
  writes it; the kit's charts are imported from `@dither-ui/kit` like any
  part), config (CHART_TYPES; `titles.ts`, the routes' titles, a leaf the
  landing can load without the docs IA; `storage.ts`, `STORAGE_KEYS` and
  `STORAGE_PREFIXES`, every localStorage key the site keeps, the ONE place
  one is spelled (never renamed: a reader's browser holds them); `player.ts`,
  `STAGE_ID` and `DOCUMENT_SCRIPT_ID`, the player's page as a composition
  writes it and the player reads it; both imported by path and held by
  `tests/site/protocols.spec.ts`, which also holds the tasks' and the
  Discord service's pinned copies of them and of the `window.og` and
  `window.ditherStudio` surfaces to the site's), lib (theme, routes (with `safeUrl`,
  the ONE test of a URL a document may carry into an href or a src: http(s),
  mailto, a raster `data:` image or a relative path, read as the browser reads
  it), base64 (`bytesToBase64`, the one chunked encoding: a document's URL
  fragment and the share cards' files go through it), menu, `storage.ts` — the ONE path to localStorage
  (`storage.get/set/remove`, `readJson` → `unknown` for the caller to parse,
  `writeJson`), never throwing where storage is blocked or full — `sfc.ts` —
  the ONE way the code generators put a document value into a component file
  (`js` for a literal, `key`, `objectLiteral`, `prop` for an attribute, `text`
  for markup text, `comment`, `px`; `componentFile` the `.svelte` file, its
  imports from `svelte` and `@dither-kit` first), so exported code carries
  values as data, never as code; a control's model is a `$state` typed as
  its component's prop (`ComponentProps<typeof X>["modelValue"]`), which a
  default alone would say too narrowly, and every exported frame passes
  `svelte-check` against the kit (`tests/site/registry-props.spec.ts`) — `sound.ts` — Kobra's interface sounds as WebAudio voices
  behind one remembered switch (`sounds`, `setSounds`, `watchSounds`,
  localStorage `dither-sounds`; a context WebKit left suspended or
  interrupted resumes on the next cue; framework free, so a model calls
  `play` from it, and a part reads the switch through `sound-switch.ts`'s
  `soundsOn`) —
  `follow.ts` — `followPointer`, the one way a drag follows its pointer
  (Touch and iOS, below) —
  `long-press.ts` — `installLongPress`, the Studio's polyfill for the
  contextmenu iOS never fires: a touch held still 500ms dispatches one at the
  finger, and when a menu took it (its handler prevented the default) swallows
  the click its release makes (a cancelled touch makes none, and a press on
  nothing keeps its click); a moving finger, a mouse, a text field and the
  platform's own menu (Android) are left alone (`tests/long-press.spec.ts`) —
  `spring.ts` — the hand's spring (`HAND_SPRING`: response 0.35s, bounce
  0.25; the user's lift of the glide for a press let go only):
  `springAt` (the closed form from a position and a velocity) and
  `springLinear` (its CSS `linear()` over `SPRING_MS`, copied into
  `app/styles.css` as `--ease-spring` behind `@supports`, the press's way
  back; `tests/spring.spec.ts`) —
  `files.ts` — `download()` and a stored .zip of text files, the ONE download
  path for the Studio's exports, the workbench and the source panel, and the
  zip's entries checked by the kit's one `crc32` (`@dither-ui/kit/engine/png.ts`) —
  `words.ts` — `breakable`, a camelCase name with a break point at each hump,
  for display only (the inspector's names) — `restyle.ts` — the reader's
  choice of styling system, kept across visits, over the `@dither-ui/restyle` package (a
  snippet in that system and the node-side utility map: see
  `packages/restyle/AGENTS.md`); `kit-sources.ts` — the one
  rule for which kit files the build serves; `add-command.ts` — the add
  command as the site hands it out (where the build serves the script,
  its manifest and files, the line that runs it, `addCommand`, and the
  kit components a snippet uses, `kitNamesIn`), import-free so the
  build's config and the crawler files read it too; `gif.ts` — the ONE GIF encoder
  (one palette, `keep` colours held exact, optional ordered dither, delta
  frames), import-free because the share-card renderer carries its source
  inline: the workbench's captures and the share cards both go through it);
  `inspect/` — what the live DOM reads as (`color.ts`: parse, print, WCAG
  contrast of a colour over its ground, by the kit's `luminance`; `geometry.ts`: boxes and segments; `measure.ts`: boxes, box model,
  type, role/name/states, Tab order and the accessibility audit, boxes at a
  `scale` for a zoomed canvas), read by the workbench and by the agent's
  `inspect`, imported by path).
- Untrusted input is parsed ONCE where it enters, into a type nothing past
  it re-checks: documents through `parseDocument` / `normalizeArtboard`
  (each field of several shapes, a glow, a texture, an easing, parsed whole
  so every shape the editors write survives; a `url` prop, an image's or an
  avatar's address through `safeUrl`), stored values through `storage.ts`
  and a parser at the reader, bridge messages through a parser in `acp.ts`
  (`permissionOptions`). Pinned by `tests/security.spec.ts` and
  `tests/site/codegen.spec.ts` (hostile labels, keys, props and
  slot text through both code generators and Svelte's own compiler).
- A docs example is a Svelte file, `pages/docs/<pack>/examples/<id>.svelte`
  (`build/catalog.ts` reads it with Svelte's parser and the TypeScript
  compiler; the meta's contract and every field are `shared/lib/example.ts`):
  - Its meta, when it has one, is the whole of a `<script module lang="ts">`
    holding exactly three things: `import { defineExample } from
    "@/shared/lib/example"`, the component's import from `@dither-kit`,
    and `export const meta = defineExample({ component, title, studio?,
    states? })` of literals only (no call, spread or variable inside it).
    Anything else in that block fails the build. The block, and the blank
    lines after it, are stripped from what a reader copies (the card's
    code, Run, the zip, the Studio's export); the kit names it imported
    move into the instance script's `@dither-kit` import (written when
    there is none), so the copy imports all it uses.
  - Then `<script lang="ts">` (imports of the OTHER kit names from
    `@dither-kit`, never the component again: Svelte refuses a name
    imported in both scripts; and the state the demo holds as `let name =
    $state(literal)`), then the markup.
  - A prop the Studio reads is handed as a literal (`rows={4}`,
    `variant="dotted"`, a bare `loop`), bound to a state (`modelValue={s}`
    or `bind:open={s}`), or set by a listener that only sets a state
    (`onUpdateModelValue={(v) => (s = v)}`); children are plain text. The
    controlled kit components take `modelValue` and `onUpdateModelValue`
    (the event `update:modelValue` of the registry), a dialog `open` and
    `onClose`.
  - The example IS a new frame of its Studio row (`faithful`: its code is
    what an unedited frame exports) when the component stands alone at the
    top of the markup, the instance script holds only imports and
    `$state`s, every prop it hands is one a setting carries at that value,
    and its children are the row's slot text.
  - A setting's value on a new frame is the meta's `demo`, else what the
    example hands the prop, else the kit's default (read from the Svelte
    component's `$props()` destructuring, its spec's `defaults` for a
    background); a prop the kit gives no default needs a `demo`.
  - A select's options keep the order the union is written in; a control
    that lists `options` is a select whatever the prop's type.
- `entities/widget/model/registry.ts` is the single source for Studio's searchable
  component library, inspector controls, untrusted-prop sanitization, functional
  demo composition, and code export. A row of a component whose docs
  example carries a `meta` is generated from it (`example("DitherKnob")`
  in its place in the list, beside it only what is code: its `mapProps`,
  its `demo`): the build's catalogue (`virtual-dither-catalog`,
  `../build/catalog.ts`, typed by `entities/widget/model/catalog.d.ts`;
  the contract `shared/lib/example.ts`, `pages/AGENTS.md`) resolves each
  setting's kind from its prop's type (a union of literals a select of
  them, `PixelColor` a colour), its value from the meta's `demo`, the
  example's props or the kit's default. The swipe area and the drawer
  indent stay hand rows, the value each binds being its demo's (`demo:
  true`). Where the example IS a new frame of the row
  (the component alone, every prop it hands a setting at its value), the
  row names it (`example`) and an unedited frame exports the example's own
  code (`virtual-dither-catalog/sources`, `codegen.ts`); an edited one is
  written by the generator. A text field that reads a `DitherField`'s
  context (DitherInput, Textarea, Select and the Email, Password, Search,
  Phone and Currency inputs, which wrap DitherInput) is `labelled`: a `label`
  text setting (empty by default) that is not the component's prop but the
  visible label of the `DitherField` the canvas (`frame-renderer/FieldWrap`)
  and the code export put it in, so the label is tied to the control;
  `boundProps` is the ONE way a registry component's props are bound
  (mapped, the label left out), for the canvas, a screen's cells and the
  code export alike, `fieldLabel` the label or null.
  `tests/field-label.spec.ts`. A row's `mapProps` hands the component
  what it takes: a setting that is not a prop is read into one (a
  bracket's `teams` into `rounds`) or, for the toaster, into its demo's
  `toast()` call (`demoToast`, the canvas's "Show toast" and the export's
  key); its meta says such a setting in `studio.story` (its kind and its
  value, before the props' settings; a key that is a prop fails the
  build). Every prop a row binds is a real prop of its component, every
  setting reaches it or its demo, and the code a frame of each row
  exports, as it comes and edited, type-checks against the kit
  (`tests/site/registry-props.spec.ts`). A row holds only what the
  Studio needs that the props type cannot say (its label, the input's
  kind, a range, the demo's values, the options it offers): every value a
  setting hands its prop as it stands (its default, an edit, each option
  of a select) is one the prop's type takes, by the checker, in the same
  spec. A component with a two-way value (a field's
  value, the chips' pick; the registry's `model` row, its prop where the
  component names it, `value` for the list pickers) keeps it as `model`;
  a demo's own state (the drawer a swipe area opens) is a `model` with
  `demo: true`, which no component and no export binds. `sanitizeModel` takes
  from untrusted input (a file, `component.add`'s or a screen cell's
  `value`, `artboard.update`'s `widget.value`) only in the kind of the
  entry's default and under `MODEL_MAX`, else the default;
  `tests/field-values.spec.ts`. Every public `Dither*` export is covered
  there or by a bespoke widget kind. A setting's second value in the
  specs (`tests/site/paint-law.spec.ts`, the export's type check in
  `registry-props.spec.ts`) is its docs example's `states` where it states
  one, else made from its spec (`secondValue` over `stated`,
  `tests/site/docs-api.ts`).

## Local Contracts

- Layer imports flow downward only: pages → widgets → features → entities →
  shared, never up (nor into the files above the layers: the entries, the
  shell, `app.tsx`, `app.css`, `routes/`), never sideways into another
  slice of the same layer, and no module reaches itself again through what
  it imports, types included (a type cycle is two files that should share
  a third: the composer's menus take their share of its props from
  `widgets/agent/model/composer.ts`, `HarnessMenus`). Two layers rank their
  slices, each rank a real dependency: entities chart and widget (a
  frame's two contents) under artboard (a frame) under editor (the
  frames) under video (a frame of the document and its reel's clips);
  widgets frame-renderer (what draws a frame) under the rest. What
  features share sits in entities (a frame's picture, its video, the reel
  timeline, the document and its history), so no feature imports another.
  `tests/fsd.spec.ts` holds all of it, with no exemption. The kit
  (`@dither-ui/kit`) may be imported from any layer; nothing imports back
  into it.
- A part imports another part by its file; a slice's `index.ts` exports
  only its framework-free modules and is how anything outside the slice
  (another layer, the routes, the shell) reaches them. Bound to Svelte,
  so entered by its file from anywhere: a part (`X.svelte`), a runes
  module (`X.svelte.ts`) and a module that takes a value from Svelte or
  from one of them (the agent's `tools`, the pan-zoom and drag handlers
  over the editor's store, the reel pool's context); a type alone binds
  nothing, so a part's props types reach other slices through the index
  (`widgets/agent`, `widgets/toolbar`). No index passes on a bound
  module. Inside a slice files import each other freely. The surface is
  what is used: `tests/exports.spec.ts` fails on an export nothing
  imports (a spec counts), so a name a slice keeps to itself is not
  exported, its props types included. Where a module behind an index
  would pull weight into a page that loads the index without using it
  (the bundler places a module by the imports that reach it, used or
  not), the slice names a second entry, listed in the spec's `ENTRIES`:
  `features/agent/acp.ts` (the ACP client, the lazily loaded agent
  panel's alone), `entities/artboard/code.ts` and the chart's and the
  widget's `model/codegen.ts` (the frame as code: the player and the
  canvas never reach the styling rewriter). A page is entered file by
  file where the routes, the shell and the build take it (`pages/docs`:
  `heads`, `share-cards`, `pages`, `pack-loaders`, `crawler-files`;
  `pages/play`: `main`; `pages/landing`: `parts`, which the landing's
  route loads; its parts by their files), never through a barrel
  (`../AGENTS.md`). `app/` and `shared/` hold no slices: their files are
  imported by path, a segment's index (`shared/lib`, `shared/config`,
  `shared/ui`) only a short way to its light modules, never the one door
  (the tools' marks, a stylesheet or a heavy engine stay out of it, as
  `shared/ui/marks.ts` does). `tests/fsd.spec.ts` holds all of it.
- Canonical routes are `/`, `/docs[/section]`, and `/studio`, plus the
  `noindex` player at `/play/`; legacy
  `#/docs[/section]` and `#/studio[/new/<type>]` links remain supported.
  Any other address (`isLanding` in `shared/lib/routes.ts` says which are
  the landing's: the root and its entry file; `tests/titles.spec.ts`) is
  the `missing` route, `MissingPage` (see `pages/AGENTS.md`), which the
  build keeps as `404.html` for the host to serve. Each page's
  crawler-visible metadata is rendered into its file from one head table
  (`pages/docs/heads.ts`, its titles `shared/config/titles.ts`
  `ROUTE_TITLES`; `tests/site/heads.spec.ts`), a docs section's
  from `seo.ts` (see `pages/AGENTS.md`). The routes are SolidStart's file
  routes (`AGENTS.md`); a legacy hash address is sent to its
  page before the app mounts (`shared/lib/legacy.ts`). Internal app links
  and public asset URLs use `routePath()` /
  `assetPath()` from `shared/lib/routes.ts` so the same build works at `/` and
  at the GitHub Pages project base.
- The document has ONE shape, `entities/editor/model/document.ts`:
  `DOCUMENT_KEYS` (`artboards`, `groups`), the edited state
  (`DocumentState`) that history snapshots and an undo restores, viewport
  and selection excluded deliberately; `StudioDocument`, that state and the
  view, what a project, a file, the agent's mirror and `document.get`
  carry; and `parseDocument`, the ONE boundary a document from outside (a
  file, storage, `document.set`, the player's page) is read through: it
  never writes its input (it reads a JSON copy), and nothing past it
  re-checks. The store reads and writes it whole (`snapshot`, `documentOf`,
  `documentSnapshot` (detached), `restore`, `loadDocument`); history
  (`model/history.ts`) and autosave (`features/persistence`) watch
  `DOCUMENT_KEYS`, so new document state is one key, one field of
  `DocumentState` (which `parseDocument` must then produce) and its
  normalizer. `tests/normalize.spec.ts` holds the parse (the input
  deep-equal to its clone after it). `checkpoint()` hands out that
  snapshot and `restoreCheckpoint()` returns to one as a single undoable
  step (the agent's per-message checkpoints); `restoreFrame(snapshot, id)`
  returns ONE frame to how a snapshot had it (put back, taken away or
  re-added), the rest left as they are, as one step (the changes bar's
  per-frame Undo).
- Editor mutations must stay undoable: every write lands in the editor
  store (`editor`, a mutable store), whose deep watch history and autosave
  hear, never in a copy of a frame or a store of a component's own. What
  changes the document's structure goes through the store's functions:
  inserting, placing, removing, copying, grouping, selecting, moving and
  sizing frames (the canvas's drags too: `placeFrames`, `setFrameBox`,
  `setGuides`), replacing the document (`loadDocument`) and undoing. A
  field a panel edits (the inspector's, the layer tree's name) and a
  field a command patches (`features/agent`) is written in place on the
  store's own frame, each through the parser or sanitizer of its kind:
  one store function a field would be a setter per field, shotgun surgery
  for no check the deep watch does not already make.
- New artboards route through `placeArtboard` after their final size is
  known; it centres every insert in the current viewport, and when a shown
  frame stands there (kept `FRAME_GAP`, 40px, apart) moves it to the
  nearest free canvas (`model/free.ts`, `freeSpot`: 20px steps out to
  2400px, nearest first) and pans the view to it when it is not wholly in
  view (the user's call after the agent's screen landed on a chart). Do not
  restore cascading, origin, or right-edge spawn logic. A generation
  (several variants of one parent) routes through `placeGeneration`: one
  centred row moved as one onto free canvas, the batch treated as a single
  insert. Duplicate and paste place their copies (`cloneArtboard` keeps
  the source's spot) beside the originals, moved as one onto free canvas,
  selected. The placement cases of `tests/site/state.spec.ts`.
- The Studio is agent-addressable through `features/agent`:
  - `protocol.ts` puts ONE command vocabulary (`runCommand`, from
    `commands.ts`) behind three doors:
    `window.ditherStudio.run()` (main world), `dither-studio:command` /
    `dither-studio:result` DOM events on `document` with JSON-STRING details
    (any script world — browser-extension agents cannot see page globals;
    strings cross worlds, objects do not), and the `<script
    type="application/json" id="dither-studio-document">` mirror in <head>
    (live document, refreshed on the autosave cadence).
  - `commands.ts` is the ONE command table, `COMMANDS`, keyed by `type`
    and held to the `StudioCommand` union (`satisfies`: a missing or extra
    command is a type error). A row is `parse` (the untrusted input read
    once into the command, or the reason it is none; nothing past it
    re-checks and nothing changes before it succeeds), `run`, `doc` (the
    registry's words), `skill` (its row in `public/agent/SKILL.md`'s
    table) and, for an action a harness has, `tool` (its definition,
    `preset`, and the composer's `step`). `runCommand`,
    `registrySchema().commands`, `STUDIO_TOOLS`, `STEPS`
    (`widgets/agent/model/steps.ts`) and the SKILL table are read off it,
    in its order (the actions' order, which `find`'s ties and `ditherDef`
    follow). Adding a command is one row; the SKILL table is then
    rewritten by `WRITE_SKILL=1 npx vitest run
    tests/site/agent-commands.spec.ts` (run in `packages/site`), which
    fails while the committed table differs. `fields.ts` holds the shapes
    a row's fields parse into (frame sizes, chart data, screen rows, clip
    specs, a score) and `summarize`. Documents, props, screens and charts
    land only through the validators the inspector and file imports use
    (`parseDocument`, `sanitizeComponentProps`, `normalizeArtboard`);
    nothing evaluates anything. A command answers "ok" only for what it
    did: `artboard.update` refuses a patch key it does not know
    (`PATCH_KEYS`; a screen's rows sent beside `widget`, as an agent did
    in a live run), a field of the wrong type, `chart` on a widget frame
    or `widget` on a chart, a `widget` key its kind does not take
    (`WIDGET_TAKES`; a bespoke widget takes its model's fields) and a
    `kind` or `is` other than the frame's own; it patches a copy,
    normalizes it whole and only then reconciles the frame in place.
    `tests/site/agent-commands.spec.ts` gives every command its malformed
    inputs (each refused with the store as it was).
  - `registrySchema()` is the machine-readable registry (every component's
    prop specs, chart/widget kinds, document shape, commands); the
    post-build (`build/postbuild.mjs`) reads it off the
    mounted studio and writes `agent/registry.json` into the build. The skill that
    teaches harnesses the document shape and the protocol is
    `public/agent/SKILL.md`; both are indexed from `llms.txt` ("Agents").
  - `evolve.ts`: a GENERATION is `count` seeded clones of one parent, mutated
    inside the allowlists (chart seed/texture/colour, registry props within
    their specs, screens cell by cell) and normalized; same parent + seed →
    same generation. `placeGeneration` (editor store) lays a generation out as
    one row centred on the viewport and selects it — the one multi-frame
    placement, a batch insert whose midpoint is where a lone frame lands.
  - `tools.ts`: the Studio's actions — `STUDIO_TOOLS` (one action
    per command table row with a `tool`, run through the one `dither` tool, with JSON-schema parameters and arguments it
    always sends, `preset`: `get_registry` asks `registry.get` for the
    brief registry, names, labels and groups, which a harness reads in one
    answer where the full prop specs run past 100 kB, and `is` for one
    component in full; `STUDIO_SERVER`, the MCP server's name the bridge
    carries a copy of, pinned by `tests/site/state.spec.ts`; `callStudioTool`
    runs
    one through `runCommand`, `finishStudioTool` turns `export_video`
    and `export_png` (the frame drawn by `artboardPng`, base64) into
    `data.files` for the bridge to write). The canvas bar's every key is
    an action here too: `duplicate` (`artboard.duplicate`), `group`,
    `ungroup` (a group's id or a frame of it), `replay`, `set_view`
    (`view`: fit every frame, the selection or one, step, 100%, a zoom),
    `inspect` (`inspect.ts`: the frame's controls in Tab order and the
    audit's findings, read off its drawn surface (`surfaceOf`,
    `entities/artboard/picture.ts`) at the canvas's zoom), `export_png`
    (`image.export` names `image/<slug>.png`), `export_svg` (`svg.export`,
    the SVG's text itself); frame summaries carry
    their `group`; the `AgentEvent` union the
    composer renders (delta, thought, assistant, tool, activity with the
    harness's ACP tool kind, plan, mode, commands, turn, error, stopped,
    done; a stop is its own event, never an error), `AgentActivity`
    (what the toolbar shows of the agent), and the composer's state: `AgentConfig`
    (`bridgeUrl`, the chosen `harness` id or `custom` + `command`, `auto`
    permission answers, `follow` — nothing secret, always saved) and
    drafts per chat, text and attachments (`dither-agent-draft-<projectId>/<chatId>`,
    `loadDraft`/`saveDraft`; a project's older draft is taken once into
    its first chat; pictures are dropped past `DRAFT_MAX` so the text is
    always kept; the panel parses what comes back with `attachmentsOf`). There is NO model client
    in the app: the composer never runs a model and never holds a key.
  - `dither.ts`: the Studio as ONE MCP tool for a harness. `ditherDef()`
    is its one definition (every action's name, no schemas: a third of
    the old list's size, guarded by its spec); `parseDither` reads its
    input once into `find | run | build`; `findFor(job)` ranks the actions
    (the `STUDIO_TOOLS` of `tools.ts` and the tools harnesses built) by the
    share of the job's words they answer, counting only words some action
    speaks of, a person's words mapped to the schema's (`wordsOf`), and
    returns the best three with their exact arguments, the kit components
    the job names, the best fit, and a nudge to build under `GOOD_FIT`;
    `callDither` runs an action (a failure answers with what it takes),
    keeps a built tool (`built`, `dither-agent-built`, newest first;
    `removeBuilt`), and runs one only after `approve`, through `sandbox`,
    its own Studio calls reaching the actions only; every action that ran
    is reported as a step (`onStep`). Guarded by the `dither` cases of
    `tests/site/state.spec.ts`.
  - `sandbox.ts`: where a built tool runs. `runSandboxed(code, args,
    call)` puts `sandboxDocument()` in an iframe with `sandbox="allow-scripts"`
    and no allow-same-origin (no page, cookies or storage), a CSP of
    `default-src 'none'` (no request of any kind), and a blob worker
    (`workerSource`: `studio.run` over messages, then the code as the body
    of an async function of `(args, studio)`) behind one `MessageChannel`;
    past `SANDBOX_MS` or `SANDBOX_CALLS` the frame goes, the worker with it.
    Proven in Chromium by `tests/site/sandbox.spec.ts` (answers through
    `studio.run` only; fetch, script imports and sockets refused with no
    request reaching a local server; no document, parent or storage; an
    endless loop stopped while the page answers; parse and throw errors
    reported).
  - `chats.ts`: a project's chats, the `chats` store shared by the Studio's
    sidebar, its search and the agent panel (`project`, `list` newest
    first as `{id, title, at, named?, pinned?}`, parsed once where the
    index is read, the `active` chat). `openProject` (a no-op when open;
    the thread a project kept before chats existed becomes its first
    chat), `newChat` (listed once something is said), `openChat`,
    `removeChat`, `renameChat` (a name kept over the first message's; an
    empty one gives that back), `pinChat`, `chatGroups` (Pinned, Today,
    Yesterday, This week, Earlier, empty ones dropped), `stepChat` (the
    chat before or after in that order), `chatsOf` (another project's,
    for search), `forgetProject` (a deleted project's index, threads and
    drafts); `saveThread`/`loadThread` keep each chat's thread
    (`dither-agent-session-<projectId>/<chatId>`, entries + usage, capped
    at 160k chars by dropping the oldest entries) and its place in the
    index (`dither-agent-chats-<projectId>`; moved to the top when
    something new is said); `titleOf` (its first message's first line) and
    `agoOf` (now, 5m, 2h, 3d, 2w, then the day). Guarded by
    the chats cases of `tests/site/state.spec.ts`.
  - `acp.ts`: the composer as an Agent Client Protocol client over a
    loopback websocket to `packages/bridge/src/dither-bridge.mjs` (see
    `packages/bridge/AGENTS.md`
    for the wire contract). Nothing at the address rejects with
    `NoBridge`, which the panel answers with its setup card, never a raw
    error; `bridgeCommand(page, file, bridgeUrl)` is that card's line
    (the file the site serves at `BRIDGE_FILE`, from `bridge-file.ts`,
    which imports nothing so `build/site-files.ts` reads it too, and which
    the panel takes through `acp.ts`, the slice's second entry; `--origin`
    only when `bridgeKnows` says the bridge would refuse the page, pinned
    against the real bridge by `tests/bridge.spec.ts`). `connectAcp`
    sends the Studio tools
    (`bridge/tools`), resolves on the bridge's `bridge/hello` (cwd, the
    known harnesses with their PATH status, the running agent or null) and
    boots a harness that is already running (`initialize` + `session/new`,
    reading modes and the model off the answer; its name from
    `agentInfo.title`, then `name`); `client.start(id | { command })` asks the
    bridge to spawn one and boots it; `stop()`, `newSession()`,
    `setMode()`, `setModel()` (`session/set_config_option` on the
    harness's own model option: `modelOf` reads the session's
    `configOptions` select of category "model", groups flattened, and
    `modelName` says which model a "default" entry is), `setOption()` (the
    same call on any other setting: `settingsOf` keeps the selects that
    are neither model nor mode and offer a choice, effort or thinking,
    each named as the harness names it); `acceptsImages` (the harness's
    `promptCapabilities.image`, `takesImages`) decides whether `prompt()`
    sends pictures (`promptBlocks`: the text, then image blocks only to a
    harness that takes them). `mapUpdate` turns `session/update` into events (message
    chunks → `delta`, thought chunks → `thought`, tool calls → `activity` with a status-only update
    keeping its title (an untitled call waits for the update that names
    it, never its id), plans, `current_mode_update` → `mode`,
    `config_option_update` → `model` and `settings`, `usage_update` (tokens used of the
    window, a cost) → `context`,
    `available_commands_update` → `commands`; the harness's mirror of its
    call of the one tool (its title the tool's name or names the
    `STUDIO_SERVER`) is skipped because it renders from the `studio/call`
    path), permission requests go through the panel's inline approval,
    `bridge/tools` advertises only `ditherDef()`, and `studio/call` runs
    `callDither` (the panel's `approveTool` asks before a built tool runs;
    without it none runs) so each action lands on the canvas as a step, `prompt()` resolves with the stop reason and the
    turn's text (one assistant entry per prose segment between tool
    calls and thoughts), abort sends `session/cancel`, `bridge/exit` fails every pending
    request. Pinned by the protocol, evolve and tools cases of
    `tests/site/state.spec.ts`; the bridge chain by
    `tests/bridge.spec.ts`.
- Styling systems: `packages/restyle/src/index.ts` is the ONE translator
  (its contract in `packages/restyle/AGENTS.md`).
  `restyleSvelte(code, system, name)` rewrites the `class` and `style`
  attributes of a Svelte file into named styles and hands back the
  stylesheet the `.svelte` file imports on `css` or `modules`; `tailwind`
  returns the code untouched. A docs snippet and an exported frame are
  written in Svelte with Tailwind classes, so they reach the rewriter as
  they are. Its data is `virtual-dither-utilities`, compiled by
  `@dither-ui/restyle/utility-map` from `UTILITY_SOURCES`
  (`build/utility-sources.ts`: `pages/docs` and `entities`) through the
  Vite plugin `build/utilities.ts` (and `rstack.config.ts` for the
  framework-free specs). The preference (`shared/lib/restyle.ts`'s value
  and watchers, read reactively through `shared/lib/styling-choice.ts`;
  localStorage `dither-styling`, a stored value no longer offered falling
  back to `tailwind`) is shared by the docs and the Studio.
  `code.get { id, styling? }` and the `get_code` tool return the component
  restyled (`tailwind` default, junk fails); the export dialog's `styling`
  control does the same for the copy and the download. New vocabulary is
  picked up by the next build or dev server start. The docs' Run plays the
  restyled example in any system. Pinned by
  `packages/restyle/tests/restyle.spec.ts`, `tests/styling-coverage.spec.ts`,
  `tests/site/svelte-code.spec.ts` (a Svelte file and a fragment in each
  system, as written, and what Svelte's compiler reads),
  `tests/site/docs-snippets.spec.ts` (every snippet compiles in each
  system) and the export and `code.get` cases in
  `tests/site/codegen.spec.ts` and `state.spec.ts`.
- SVG: a frame (or the selection, each frame at its place) as a layered
  SVG a design tool keeps editing (Figma, Illustrator, Sketch, Penpot),
  read off the frame as drawn (`surfaceOf`) at the canvas's zoom by
  `entities/artboard/vector.ts` (`framesSvg`; the walk's shared state and
  colours in `walk.ts`, a box's paint in `box.ts`) and written by `svg.ts`
  (framework-free: the scene's nodes, `svgDocument`, `cellRuns`,
  `fontStack`, `parseColor`; computed CSS read as SVG in `css-svg.ts`:
  radii, gradients, tiles, basic-shape clips, shadows). Each frame is a group named after it (ids
  are the names design tools show as layers, each once), clipped to its
  box, a `Background` layer (the surface's fill over what the page shows
  under it, opaque) and then the frame's own layers: a chart's as the
  layer tree names them (`layersOf`: its root, the back SVG as the grid,
  the canvases as the series, the front SVG's parts as the X and Y axes
  by where they stand, else the series' markers, the page layer as the
  legend), a screen's rows and cells (`screenLayers`; the renderer marks
  each with `layerMark(id)`), any other widget one layer named after its
  component. Inside a layer: a box as the page paints it (`box.ts`):
  outer shadows (blurred by a filter), its fill and each background
  layer (a linear or radial gradient as an SVG gradient, a tiled layer
  as a pattern, so a dot grid stays a pattern; a kit tone class,
  `dk-tone*`, as that tone's own pattern from the kit's `tonePatterns` in
  its ink at `--dk-cell`), inset rings (an inset shadow of spread alone:
  a pressed key), its border and outline, each corner its own radius (a
  `<rect>` where they agree, arcs where not); what a box clips (overflow,
  a basic-shape `clip-path`) in a clipped group; a positioned
  `::before`/`::after` as a box; a checkbox, radio or slider the browser
  draws as plain shapes in its accent;
  each line of text (a field's value or placeholder, an SVG tick's text
  too, its anchor resolved) a `<text>` at its baseline, no anchor or
  baseline attribute, in its size, weight and face (the stack from
  `fontStack`: the faces a tool ships first, Michroma, Inter, JetBrains
  Mono for the system mono; CSS's system keywords out), an inline SVG's
  shapes copied with their computed paints and their place as a matrix
  (what they refer to in `defs`), a canvas's print as its cells merged
  into runs, one path an ink (its read-back held to `MAX_INKS` inks by
  `quantizeInks`, a median cut of its colours as they show, so a line's
  few cells keep their hue; a CSS filter on it, the glow, kept as an SVG
  filter, blur, brightness and saturation, with its blend), and a canvas
  the inks would move past `INK_TOLERANCE` or that runs past `MAX_RUNS`
  (a photo, a smooth ramp) as its current frame in a PNG `<image>`, as
  an `<img>` is (one drawn pixelated, a still avatar or spinner, is cells
  like a canvas). What SVG cannot say is approximated and listed in the
  file's `<desc>`: blurred or offset inset shadows, a masked or filtered
  `::before`/`::after` and one in the flow left out, a mask other than a
  tone drawn unmasked, a `clip-path` that is not a basic shape left
  unclipped, a conic gradient in its first colour, a rounded border with
  unequal sides drawn square, a native control drawn as plain shapes (the
  reader is synchronous, so it never rasterises).
  Every colour is written as hex (`oklch()` and `color-mix()` read back
  through a pixel). Delivery: `svg-copy.ts`'s `copyFramesSvg` writes
  `image/svg+xml` with `text/plain` where `ClipboardItem.supports` says
  the browser takes it (Chromium), else the text alone through the kit's
  `copyText` (Safari, Firefox; Figma, Penpot and Illustrator read SVG text
  on paste), and says which (`SVG_COPY_SAID`); `saveFramesSvg` downloads
  `<name>.svg` (`selection.svg` for several); `copySvg` and `saveSvg` do
  the same for any SVG's text. Any element is read the same way by
  `elementSvg(root, name, skip?)` (zoom 1, no model layers, `skip`
  leaving out what it names): the docs previews' workbench copies and
  saves its stage with it (`widgets/workbench/AGENTS.md`), so the Studio
  and the docs write one SVG. UI: the canvas bar's "Copy
  as SVG" and "Save as SVG" keys (the selection) and the export dialog's
  "Copy as SVG" and "Download SVG" (its frame). Protocol: `svg.export {
  id? | ids? }` (the selection by default; malformed ids refused, a frame
  not drawn fails) answers `{ ids, file: svg/<name>.svg, svg }`, the
  `export_svg` tool. Pinned by `tests/svg.spec.ts` (the writer and a known
  frame), `tests/site/svg-export.spec.ts` (a frame of each chart type
  and widget kind, a screen's layers, the selection, the command) and the
  `svg.export` row of `tests/site/agent-commands.spec.ts`.
- Clock for drivers: `clock.seek { seconds? }` / `clock.release` hold or
  free the kit clock from the protocol (the `seek_clock` tool), and
  `window.ditherStudio.clock` exposes the same four calls (`seek(seconds)`,
  `release()`, `directed()`, `time()`), so a screenshot from any driver —
  CDP, WebDriver, Playwright, a DOM event from an extension world — lands on
  a held moment in any engine.
- Video: `entities/video` turns ONE frame into a HyperFrames
  composition (hyperframes.dev — HTML that `npx hyperframes render` turns
  into a deterministic MP4). `compositionHtml` writes the root contract
  (`data-composition-id/width/height/duration/fps`; the frame IS the video
  frame), embeds the frame's document as JSON with `<` escaped, and carries
  the player inline (`{ js, css }`, `</script` escaped in the bundle) or by
  reference (`{ jsRef, cssRef }`). The player is `pages/play`; its
  single-file bundle is `play/player.js` + `player.css` (one classic
  script, no async chunks, every asset a data URI), built with the site by
  `build/standalone.ts`; `playerAssets()`
  fetches it from the same origin and on a dev server, where it does not
  exist, the export says so. Delivery: the Studio's video dialog downloads
  the self-contained file; the `video.export` protocol command returns the
  composition referencing `./player.js` + `./player.css` and the assets'
  absolute URLs (sync, for any consumer); the `export_video` tool is
  finished by `finishStudioTool`, which ships `data.files` for the bridge
  to write under the harness's project as `video/<slug>/index.html`.
  Options normalize to seconds 1–600
  (default 6; a reel's default is its length), fps 24|30|60, theme
  dark|light. Pinned by
  `tests/composition.spec.ts`, the `video.export` case in
  `tests/site/state.spec.ts`, and the file case in `tests/bridge.spec.ts`.
- Reel: a frame that plays other frames in order. `ReelModel`
  (`entities/widget`: `{ kind: "reel", clips: [{ id, seconds, transition: {
  kind: cut|dissolve|wipe-right|wipe-left|wipe-down|wipe-up, seconds, cell,
  seed } }] }`) references other artboards by id, so history, persistence
  and `normalizeArtboard` (string ids other than the reel's own, seconds
  0.1–600, transition seconds ≤ the clip's, cell 1–16, kind one of
  `REEL_TRANSITIONS`, junk replaced) cover it; `createClip`/`createReel`
  seed 3s clips coming in over a 0.6s dissolve; `addReelArtboard(ids)`
  (editor) cuts frames in order (reels and unknown ids dropped) into a frame
  sized like its first clip; `removeArtboard`/`removeSelected` prune
  dangling clips; `evolve` leaves a reel alone. `entities/widget/model/reel.ts` is the pure
  timeline on the kit's `planSequence`: `reelAt(clips, t)` → the clip on
  screen, the outgoing clip while its transition runs (none under the first,
  which comes in over the frame's background), the eased progress;
  `reelDuration`, `reelLoop`, `wipeDirectionOf`. `widgets/frame-renderer`
  plays it: one `DitherReveal` layer per clip on screen, keyed by its slot
  so a clip's surfaces survive going from incoming to outgoing, masked by
  the transition's progress; time is the kit clock (free-running it loops
  and `replayToken` restarts it; directed it is the composition's moment,
  held past the end); reduced motion cuts; `data-reel-clip/time/total` and
  `data-reel-layer` are the walk's probes. Clips resolve from the
  `REEL_POOL` context (the player provides its document's frames) or the
  editor's artboards; `ReelClip` renders a clip through `StillFrame` (a
  clip is never a reel, so the renderers import no cycle) at its own size,
  scaled down (never up) to fit. Export: `compositionHtml(…, extra)`
  embeds the reel's clips (`reelClips(a)`) in the composition's document and
  `defaultSeconds(a)` makes a reel's video as long as its cut (the dialog,
  `video.export` and `export_video` default to it). Protocol: `reel.add {
  name?, clips: [id | { id, seconds?, transition? }], frame? }` (unknown ids
  and reels fail loudly, other junk is sanitized), `artboard.update {
  widget: { clips } }` rebuilds the cut, the `add_reel` tool; `code.get`
  answers a comment — a reel has no component file, it is a video. UI: the toolbar's
  `reel` action cuts the selection in selection order (hidden when only
  reels are selected); the inspector's `ReelPanel` edits length, transition
  kind/seconds/cell per clip, reorders, removes, adds from a picker. Pinned
  by `tests/reel.spec.ts` (timeline, model), `tests/site/carried-reel.spec.ts`
  (the store and the protocol) and the reel renderer cases of
  `tests/site/render.spec.ts` (on a seeked clock).
- Film: a reel with a camera, callouts, chapters and a score. Each clip
  carries `camera: [{ t, x, y, zoom, tilt }]` (t 0-1 of the clip; the frame
  point looked at, 0-1; zoom 1 = the frame fitted, 0.25-8; tilt ±30
  degrees; at most 16, sorted), `callouts: [{ x, y, label, note, side, from,
  to }]` (a frame point, a 48/64-character label and note, left|right, up
  inside the clip; at most 8, none without a label) and `chapter: { line,
  spec: [[figure, words]] } | null` (80 characters; up to 4 rows of 12/32;
  a blank line is none); the reel carries `score: { seed } | null`.
  `createClip`/`createReel` start them empty and `normalizeArtboard` fills
  and sanitizes them (control characters out), so reels from before films
  load as still reels. The reel's timeline adds the film's:
  `cameraAt(keys, t)` (eased like the transitions, the first key held
  before and the last after), `cameraTransform(cam, w, h, lens)` (the CSS
  transform about the stage's centre: `perspective() rotateY() translate()
  scale()`), `cameraPoint(…)` (the same arithmetic for one frame point, so
  a callout tracks it exactly; no DOM measuring, which could not be
  frame-exact under the renderer), `CAMERA_MOVES` + `cameraMoveOf` (the
  inspector's still / push in / pull out / pan right / pan left / drift),
  `calloutsAt(clip, local)` (drawn over 0.9s from `from`, faded over 0.3s
  to `to`), `chapterAt(clips, moment)` (the last chapter at or before the
  clip on screen, the one before it while it comes in over 0.5s),
  `hasChapters`, `scorePlanOf(reel, seconds)` (clip starts, chapter turns,
  callout landings, the seed); `features/reel`'s `playScore` (the Studio's preview: the
  kit's samples through Web Audio, once). `ReelRenderer` (opaque, the page
  background) runs each clip layer through its camera, draws the callouts
  over a stage that is a size container (an SVG leader drawn by its dash,
  a ring with an ember core, the label and note in `cqh`), and puts
  `ReelBand` (22% of the frame, a size container: the line and the
  figure-first spec list, a new chapter dissolving in through
  `DitherReveal`) under the stage once any clip sets a chapter; reduced
  motion holds the first key, draws callouts at once and turns chapters
  without the dissolve; `data-reel-camera`, `data-reel-callout` and
  `data-reel-chapter` are the walk's probes. The inspector's `ReelPanel`
  sets a clip's camera move, chapter line and three spec rows, and its
  callouts; the reel's score (on, seed) and "Play with score" (the reel
  replayed with the preview). Protocol: `reel.add` takes `camera`,
  `callouts`, `chapter` per clip and `score` (`true` | `{ seed }`), passed
  raw to `normalizeArtboard`; `artboard.update { widget: { clips?, score? } }`
  patches either; `add_reel` describes them. Export: `scoreWav(a, seconds)`
  synthesizes the cut at the video's length (`scoreCut` + `wavBytes`); the
  self-contained composition (the dialog, the bridge's file) inlines it as
  a data URI and `video.export` references `./score.wav` and returns
  `score: { path, base64 }`; either way `compositionHtml` adds `<audio
  id="dither-score" data-start="0" data-duration data-track-index="1">`,
  which HyperFrames mixes into the MP4. `features/agent/film.ts`
  (`addLaunchFilm`, the Studio's `#new/film`) builds the film's own demo
  through `runCommand`: an area chart, a galaxy, a 640x360 dashboard
  screen, a bar chart and an ASCII "dither-ui", cut into a 21s 960x540 film
  (chapters, camera moves, three callouts, score seed 7), its frames in a
  row under it. Pinned by `tests/reel.spec.ts` (the "film" cases),
  `tests/site/carried-reel.spec.ts`, the renderer cases of
  `tests/site/render.spec.ts` and `packages/dither-kit/tests/score.spec.ts`.
- Keyboard map lives in `features/keyboard/useShortcuts.ts` (the canvas's
  keys in `useShortcuts`, the page's own in `usePanelShortcuts`, read
  through one table, `pageKeyOf`: ⌘K search, ⌘I the chat, ⌘B the
  sidebar from anywhere, ⌘⇧↑ / ⌘⇧↓ the chat before or after outside a
  field; the canvas's arrows nudge only without ⌘); every new shortcut
  also gets a row in `ShortcutsHelp.tsx`. What a field is, where no
  shortcut, Space-to-pan, `?`, a menu's arrows or the workbench's keys
  answer, is one rule, `isTyping` in `shared/lib/keys.ts`: an input, a
  textarea, a select, anything contenteditable; a button (a menu's items
  too) is not one.
- Pointer transforms use `features/artboard-transform`'s `startDrag`; it filters by
  pointer id and owns pointer-up/cancel/unmount cleanup. Artboard surfaces drag
  only from non-interactive regions so live controls retain pointer ownership.
- Move, nudge, duplicate, delete, lock, and group commands act on the complete
  selection; locked members remain stationary.
- Toolbar hierarchy: project, insertion and panels in the title bar; the
  view, the selection's edit, data and export actions and Inspect in the
  canvas bar (`widgets/toolbar/CanvasBar.tsx`, over the canvas's foot,
  always there, its keys disabled rather than removed). Project file
  import/export stays in the project menu.
- Studio lifecycle watchers are singletons while the route is mounted:
  `startAutosave`/`startHistory` replace prior handles and StudioPage stops them
  on unmount. Route revisits must not accumulate deep watchers.
  StudioPage hydrates in a pre-effect, ahead of its children's mounts, so
  a fresh document's frame is placed before the canvas measures itself
  (the frame framed once it has), and opens the kept panel in `onMount`,
  after the canvas measured without it: the document and the view match
  the Solid page's on the same storage. A watcher that skips its first
  read (Solid's `on(..., { defer: true })`) is `watching` in
  `entities/editor/model/watch.svelte.ts`, component-scoped.
- A11y floor: icon-only buttons carry `aria-label` (+ `aria-pressed` for
  toggles); dialogs use `role="dialog" aria-modal`, close on Escape, focus on
  open and TRAP Tab — app dialogs wrap their panel in the kit's
  `DitherFocusScope` (ExportDialog with `autofocus=false`, its own close
  button taking focus as it opens, since it mounts lazily with
  `open` already true; ShortcutsHelp with autofocus), which also restores
  focus on close (the toolbar's library, a popover dialog, closes on Escape
  from anywhere in it and hands focus back to its key); menus (toolbar
  project/library, ContextMenu `role="menu"`
  + `menuitem`) dismiss on Escape and on a pointer outside, focus their
  first item on open, and take ArrowUp/Down/Home/End through
  `shared/lib/menu.ts` (`menuKeydown`, `focusFirstMenuItem`); opened by a
  finger (a tap, a long press) a menu or the library takes focus on
  itself (`tabindex="-1"`), never on an item or a field, so no on-screen
  keyboard rises and nothing stands ringed under the finger, and focus
  handed back to a key after a touch comes back unringed
  (`shared/lib/hand.ts`: `focusOnOpen`, `focusBack`; the hand is the last
  pointer or key down, `installHand` in the entry); no
  `window.prompt`/`confirm` — the project menu names inline (Enter commits,
  Escape backs out) and deletes through `DitherAlertDialog`; global `:focus-visible` ring is in `app/styles.css` — do not
  suppress. Every page holds one h1 and one main (the Studio's h1 and the
  player's are visually hidden); what a scene keeps unseen is inert (the
  agent story's parts not laid out yet), and what the rise holds stands up
  at once when focus comes into it (`:focus-within`, `RiseWords.css`), so Tab never
  lands on what does not show. Interactive targets are at least 24px on their short side
  (`h-6` / `min-h-6` / `size-6` on dense chrome). Pressed and selected
  chrome is `.ring-on` and every toggle carries `aria-pressed` (state is
  never colour alone); the accent blue is the CANVAS's selection colour
  only (artboard ring, handles, snap guides, marquee, screen-cell rings);
  a frame handed to the agent wears a dashed ring in the signal ink instead.
  The accent blues stay tuned to clear 4.5:1 against white (light
  `#1d63d0`, dark `#1f6fd6`) — do not brighten them back.
- Touch and iOS: the app's stylesheet sets every field to 16px at least on
  iOS WebKit only (`@supports (-webkit-touch-callout: none)`, unlayered so
  it outranks the utilities; the source editor grows its gutter with it),
  so focusing one never zooms the page; full-height layouts use `dvh`
  (the Studio, the docs rails, dialogs and menus capped in height), never
  `vh`, which hides their foot under Safari's toolbar. The Studio's canvas
  is `touch-none` and the Studio installs the long press for its menus;
  the Studio is an app window, not a page: its root has
  `overscroll-behavior: none` (no rubber band, no pull to refresh), its
  window `touch-action: manipulation` (a quick second tap on a key never
  zooms), and its canvas takes no text selection or iOS callout under a
  held finger (a field in a frame keeps its own). Every drag follows ONE
  pointer through `shared/lib/follow.ts` (`followPointer`: the pressing
  pointer's moves only, ended by its release or its cancel, so a touch the
  browser took for a scroll leaves nothing steering; `tests/follow.spec.ts`),
  and a surface a finger drags in (the colour square, the curve, the
  canvas) is `touch-none`. A frame's resize handle reaches 24px on the
  screen under a cursor and 40px under a finger whatever the zoom
  (`--zoom` on the frames' layer, `widgets/canvas/Artboard.css`), the
  frame's name (its move grip) standing over that reach. That key is
  unseen: the canvas draws the selection's outline, the handles (8px at
  any zoom), the snap guides and the marquee in ONE SVG layer over the
  frames, in screen px, taking no press (`widgets/canvas/Overlay.tsx`,
  strokes `non-scaling`; the canvas cases of `tests/site/render.spec.ts`). A menu
  opened at a point moves in from the window's edge (`inView`, the kit's
  engine). Keys shown on hover show on a screen without hover
  (`[@media(hover:none)]`). A press is the key's own `:active` (WebKit on
  iOS may show no press on a quick tap: the press is feedback, never
  state), and the site's menu under lg is a bottom sheet (`pages/AGENTS.md`,
  Header).
- The inspector's names (and the shared fields' it uses: NumberField,
  Segmented, Toggle, BloomField, TextureField) stand in ONE column,
  `.prop-name` (`--prop-name`, 5.5rem, `app/styles.css`, unlayered), so
  every control in the panel starts on one line; a long camelCase name
  breaks at its humps (`breakable`), never under its control. Paired
  fields sit on `.prop-pairs` (the first of a pair on the name column, the
  second a name its own width, by subgrid); a field with a unit takes its
  own row (a pair's half is too narrow for one); a row indented under a
  name indents by `--prop-name` and the gap. No name keeps a width of its
  own: `tests/inspector-names.spec.ts`.
- Layer tree is a `listbox`: every row type is a focusable `role="option"`
  with `aria-selected`, Enter/Space select (only when the row itself is
  the target, so rename inputs don't retrigger), ↑/↓ move focus and MUST stopPropagation — the same keys
  nudge artboards at window level. A row's lock and hide keys show on hover,
  while the row holds focus (a key Tabbed to is never invisible) and
  always on a screen without hover; its menu opens on a right click or a
  long press, the rows taking no text selection (the rename field does); a
  hidden row says so with its eye-off key and an italic name, its text
  kept at AA, never dimmed. New row kinds follow this shape.
- Design tokens: shadcn-style CSS vars in `app/styles.css`; components use
  token utilities (bg-background, text-muted-foreground, border-border), never
  raw hex. The same file holds the site chrome voice (`@layer components`:
  `.nav-a` and `.micro` in sentence case, `.nav-pill` (a machined
  secondary key: 10px radius, the hairline, a narrow reflection on its
  top edge), `.led`, and `.ring-on` — the ONE pressed/selected state: ink
  text, a hairline ring in the control edge, a breath of fill, never a
  colour fill; an outline in forced colors), the theme's two control
  inks (`--edge`, the control edge: titanium dimmed to 3:1 on every ground
  it meets, pressed fills included, WCAG 1.4.11; a site field's boundary
  is `border-edge` (a scoped field: `var(--color-edge)`), turning
  `border-ring` on focus, while `--border` stays the hairline of
  containers and dividers; `--destructive`, `text-destructive`, the ink
  of delete, remove and a failed read, is the ember (`--swatch-orange`,
  the one signal accent: red is the user's reject), 4.5:1 on the theme's
  grounds (`tests/theme-contrast.spec.ts` follows the reference); a
  scoped rule that colours a key outranks the utility, so a key wearing
  both carries its own `.key.text-destructive` rule, which
  `tests/destructive-ink.spec.ts` checks across this tree), and
  the look's MATERIALS, after the user's Y2K
  design system V5 (root `AGENTS.md`), per theme on `:root` (light) and
  `.dark`: `--chrome` (chrome type: gunmetal on light, its lightest stop
  4.5:1 on white; bright on dark), `--chrome-key` (satin aluminum, both
  themes: chrome `#D4DCE1` with a narrow reflection, no hard band),
  `--chrome-rim`, `--shell-ground` (anodized graphite on dark, bone
  ceramic on light, lit from the top left), `--well`, `--gloss`,
  `--recess` and `--recess-sm` (a surface pressed in, shadowed from the
  top left), `--smoke` (smoked polymer: graphite on dark, bone on light),
  a light `--muted-foreground` a step deeper than the kit's (`#5b6270`,
  AA on the bone grounds, not only on white; the faintest text ink: no
  ink fades below it, so never `color-mix` it toward transparent),
  `--float-shadow`, `--ease-settle` (the glide: the kit's
  `GLIDE_BEZIER`; also Tailwind's default transition curve, so every
  `transition-*` utility glides; `tests/motion.spec.ts` holds both
  sites' copies to the kit and finds no other curve or linear wipe in the
  site's motion), `--ease-spring` and `--spring-time` (the hand's spring
  as `linear()`, the glide where it is not supported; only a press let
  go), `--press-time` (a press's travel down), the press's rules (every
  pressable's `:active`, `--press-t` the transition its own list carries
  as `scale var(--press-t)`, `--press-scale`; `tests/css-motion.spec.ts`),
  `--cut` (16px), `--display-face`
  (Michroma, then the mono; the `font-display` utility reads it; its
  `@font-face` is `shared/fonts/display.css`, imported by the landing and
  the docs only, never by the player, whose bundle inlines every asset).
  Classes:
  `.chrome-type` (the ramp clipped to the glyphs, one horizon per line),
  `.spec` (spec label: uppercase, tracked, 10px) and `.speed-tag` (a
  slanted plate), the ONLY uppercase in the site's own chrome;
  `.hardshell` (two corners cut by `clip-path`, which clips what it
  holds, fixed descendants included; the cut's outline written once,
  `--hardshell-cut`, which the shell and its ring both clip by, so the
  cut is never restated (`tests/design-doc.spec.ts`); a chrome-glint
  ring along the cut;
  the shell ground (no fasteners or other manufacturing theater: the
  user's brief keeps one credible joint, the cut); set `--cut`
  locally for a smaller cut), only for a page's one shaped hero panel
  (the Studio's canvas, a dialog); `.flat-shell` (its flat sibling for
  every other panel: the shell ground, one hairline, a 10px radius);
  `.gel` (an
  asymmetric pebble recessed into its shell, `overflow: hidden`, a
  directional highlight over its top 38%; chips in it take z-index 4);
  `.capsule` (a floating smoked-polymer shell: `--smoke` under a light
  8px blur, a narrow reflection, the float shadow; never frosted glass);
  `.rim` (the chrome rim on any positioned element; `.gel` and `.capsule`
  carry it); `.key-chrome` (the primary key: a satin aluminum capsule
  with obsidian ink, lifting 1px on hover except under reduced motion;
  the ONLY capsule key, every other key is machined); `.track` (machined
  segments recessed into the surface: 2px padding, 10px radius, its keys
  7px; the picked one `.ring-on`). Chrome type goes on display type only
  (the landing's statement, section titles and figures, the docs' page
  title), never on body text or every heading. Reduced transparency
  drops the shell ground and the highlight and makes the capsule solid;
  forced colors drop the cuts, rims and chrome type for system colours
  and plain borders (tracks bordered, the pressed segment outlined).
  `tests/theme-contrast.spec.ts` reads both themes' tokens from the
  stylesheets and holds the foreground, muted and destructive inks at
  4.5:1 and the edge and ring at 3:1 on the page, card, smoke, every
  shell stop and the pressed fills, chrome type's stops at 4.5:1 on the
  page, and the pressed ring to the edge.
  Shared by the docs and the Studio; none of them grows a voice of its
  own. The landing takes only `.nav-a`, `.chrome-type`, `.key-chrome` and
  the dark theme's tokens from it (always dark), printed on its own
  obsidian (root
  `AGENTS.md`, `pages/landing/chapters.css`): its keys, picked segments,
  cards and panels are fills on one raised ground, never rings or tags;
  its only hairlines are the frame's.
- The app hydrates the prerendered page whole (standard SvelteKit, no
  islands: the user's call), save the landing's parts whose code comes
  later (`pages/landing/Later.svelte`), each hydrated in place as it
  nears; before it does, `hooks.client.ts`'s `init`
  installs the hand, sends a legacy hash address to its route and waits
  for the page's stylesheets (`app/sheets-ready.ts`). The prerendered
  page is what a crawler reads and what paints first, and kit components
  gate on measured state (chart `ctx.ready`, mount flags), settling after
  hydration. The display face is preloaded with each page's HTML, and
  each page's head carries the site's speculation rules
  (`speculationRules` in `app/page-reveal.ts`: the landing and the docs
  rendered ahead when a pointer rests on a link to them, the Studio only
  fetched, the cards' renderer, the player and the kit's sources never;
  Chromium only, and off under DevTools), both set by the shell
  (`app/shell.ts`, stamped by `hooks.server.ts`). `tests/first-paint.spec.ts`.
- Docs sections are DIRECT children of `.docs-flow` (`pages/docs/DocsPack.tsx`,
  the flow's island): each is prerendered as its own page
  (`routes/docs/[section].tsx`), which holds only its section's pack
  (`docs/packs.ts`, `packOf`), the pack's other sections held back in the
  bytes by the flow's rule (`pages/AGENTS.md`, Wayfinding): a new pack is
  a row in `DOCS` (`docs/groups.ts`) and its loader, every section a
  pack's `DocSection`.
  New section wrappers must stay direct children of `.docs-flow`.
- One app per page, its module state (the styling, the sounds, the
  theme) shared by every part. What moves on a page's bytes (the rise,
  the scroll scenes, the press) is the classes the server renders
  (Motion, below); a browser-only heavy part (a shader, the model
  parsers) loads with `{#await import(...)}` once `onMount` opens its
  `{#if}`, so neither its chunk nor its work reaches the server render;
  the landing's heavy parts come through `pages/landing/Later.svelte`
  (`pages/AGENTS.md`).
- Motion (the user's call: "I don't want any animations to be JS; I want
  them to be no JS and be class names"): every motion of the site's own
  is a class's CSS, a transition, `@keyframes` or a scroll-driven
  animation, inside a `prefers-reduced-motion: no-preference` query (a
  scroll timeline also inside `@supports (animation-timeline: view())`),
  so a reader who asks for less, a browser without scroll timelines (Safari
  before 26, Firefox) and a page with no script all see the end state, and
  nothing waits hidden for the app. A script may toggle the class or the
  attribute a motion keys on (the menu's `data-phase`, the car's
  `data-driving`) and pause or play the kit's canvas art (`drive.ts`,
  `coverPage`); it never moves anything itself. What a stylesheet cannot
  drive alone (a sheet dragged under a finger, a spring from its velocity,
  a ground travelling from link to link) is dropped. The kit's dithered
  canvases draw in script, and `tests/no-js-motion.spec.ts` names every
  other file that still runs the frame clock, plays an animation or writes
  a transform, each with its reason (the brand's cells, the docs' demos of
  the kit, the Studio's film, the inspect tools' canvases, placements a
  transition then moves); `tests/css-motion.spec.ts` holds the classes.
- Page transitions: the routes (`/`, `/docs`, `/studio` and the section
  pages) opt into cross-document view transitions of the `page` type in
  `app/styles.css` (`@view-transition { navigation: auto; types: page }`,
  none under reduced motion), and the arriving page wipes in from the left
  over the old one, CSS alone: a registered `--front` runs 640ms on the
  glide, quantized to the 32px tile, and the new page's mask is whole to
  three strips of the kit's Bayer ranks (`--bayer-<k>`, the 4x4's cells
  under rank k, held to `BAYER4` by `tests/css-motion.spec.ts`), the old
  page's the same strips the other way 64px ahead, so a band of the signal
  ink (the group's ground) leads the front. Going back through history
  wipes the same way (no script reads the direction). Where a browser has
  no cross-document view transitions the page arrives at once. The shell
  holds each page's first frame to the `PAGE_END_ID` marker at the end of
  its body (`PAGE_EXPECT` in `app/page-reveal.ts`, `<link rel=expect
  blocking=render>`), since Chromium drops a transition into a page it
  paints mid-parse. The rise (`pages/landing/RiseWords.css`: a headline's
  words up one after another on the glide, 24px, then its blocks) is a
  holder's class: `.rise` on its own view timeline as it comes into view,
  `.rise-open` (the first screen's) 900ms as the page opens, the words 60ms
  apart, then the blocks 90ms apart. On a page that turns with the reader's theme (`TURNS_WITH_THEME`
  in `pages/docs/heads.ts`: the docs and the Studio) `THEME_HEAD_SCRIPT`
  (`shared/lib/theme.ts`, reading `STORAGE_KEYS.theme`) sets the
  stored theme on `<html>` before the first paint, so a reader in light
  never meets the dark bytes until the app mounts. The theme toggle
  (`useTheme`'s `turn`, `shared/lib/useTheme.svelte.ts`) starts the one view transition of the `theme`
  type (`THEME_TURN`; where the browser has typed view transitions and
  motion is welcome, else it turns at once), and the stylesheet prints the
  new theme in over the old one through the 16 ranks, 4px cells, 480ms.
- Install and offline (the Studio is a PWA; the landing and the docs are
  not): `app/offline.ts` names the app's path (`OFFLINE.app`, `studio/`)
  that the manifest's place, the worker's scope and its kept page all
  read. `app/install-files.ts` is also read Node-side
  (`build/site-files.ts` loads it; `.ts` imports): the app's manifest
  (`studio/app.webmanifest`; `id`,
  `start_url` and `scope` all `.`, standalone, the Studio's dark ground
  as background and theme, icons a folder up), every icon drawn from
  `MARK_CELLS` as a PNG through the kit's encoder (`@dither-ui/kit/engine/png.ts`; the maskable one's mark inside
  the 80% safe circle) and
  the tab's SVG, all listed by `installFiles()`
  and emitted by the `siteFiles` plugin, and the head tables the pages
  render (`ICON_HEAD`, the icons, on every site page from the shell;
  `APP_HEAD`, the manifest and iOS's app tags, on the Studio's route
  only). The
  worker's rules are pure: `strategyFor` reads URLs against the SITE's
  root, since the app's assets live outside its scope and every fetch a
  controlled page makes reaches the worker (pages network first;
  `_app/immutable/` and the sprite's `_build/assets/`, both named once in
  `shared/config/hashed.ts`, cache first, being named by content; the site's other files
  stale while revalidating; non-GET, range reads, other origins,
  `trailer/`, `og/`, `embed/`, `oembed/`, `play/` and the worker itself
  left to the network), `pageAssets` (what the app's page loads, kept at
  install with the build's own list of the Studio's chunks, `buildKeep`,
  which `build/standalone.ts` defines as it builds the worker: the client's
  entries but any that holds another route's `+page.svelte`, and all the
  Studio's route reaches),
  versioned cache names (a new `OFFLINE.version` drops the
  old), `inApp`, `strayScope` (a registration whose scope is not the
  app's: the first PWA build registered at the site's root, and a browser
  keeps that scope while updating its worker in place, so the landing and
  the docs stayed under it; such a worker answers nothing, drops the site's
  caches, unregisters and reloads the pages it held), and `registerOffline`, which the Studio's route calls
  as it mounts: it registers only on the Studio's path, after load,
  production builds only, scoped to the app. `app/sw.ts` only wires them to the
  worker's events (types of its own: the DOM and WebWorker libs cannot
  meet in one program) and is built alone as a classic script
  (`build/standalone.ts`), at the site's root. Guarded by
  `tests/install.spec.ts` and `tests/site/worker-player.spec.ts`.
- `shared/ui/mascot.ts` is the mascot's one table (the brand's diamond
  come alive, ORIGINAL: an 11x15 cell grid, the body printed through the
  Bayer thresholds, an eye hole beside an ember optic that never shuts,
  the mark's ember heart and antenna tips;
  poses idle, blink, hop, wave and fly, where the antennae fold into a
  rotor whose `turn` steps it round; `mascotParts` hands its parts, a
  row up off the ground, to the sprite); `Mascot.svelte` draws it as a
  decorative SVG in `currentColor` of the sprite's parts (antennae or
  each rotor turn, body, feet, a lid on the eye), posed by `data-pose`
  and `data-alive` and moved by `Mascot.css` alone, no timer: standing a
  row down, a blink every five seconds when `alive`, a hop under a
  `:hover`, the rotor a quarter turn every 60ms while it flies, all held
  still under reduced motion. Imported by path. Guarded by
  `tests/mascot.spec.ts`.
- `shared/ui/sprite.ts` is the site's ONE SVG sprite's address and ids
  (`spriteRef`, `markSymbol`, `BRAND_SYMBOL`, `MASCOT_SYMBOLS`):
  `sprite-file.ts` draws it from the sources (every kit glyph as the
  kit's `iconSymbols` writes it, every tool's mark verbatim, the brand
  mark and the mascot's parts from their cell tables, an ink's cells one
  path through `cells.ts`'s `runPaths`) and names it by its content
  (`_build/assets/sprite-<crc>.svg`); the `siteFiles` plugin emits it and
  defines `SPRITE_DEFINE` to its path for the app, so the Studio's worker
  keeps it with the page (`pageAssets` drops a `#symbol`). An external
  file, not one inlined in each page: cached once across pages, where an
  inlined sheet weighed on every page more than the inline glyphs it
  replaced. `ToolMark`, `BrandMark` (its own mark; another grid's
  `cells` draws its runs inline), `Mascot` and, through the kit's
  `IconSprite` context `routes/+layout.svelte` provides, every `DitherIcon` on a site
  page `<use>` it. What is drawn to an image or exported draws its own
  paths (`IconSprite` set back to `null`): a docs demo and its workbench
  (`DemoCard`), every Studio frame (`FrameRenderer`). Guarded by
  `tests/sprite.spec.ts` (each symbol against its source, the mascot
  stood in every pose from its parts).
  `car.ts` is the mascot's car on the same cell grid (an original wedge
  speedster: the body printed like the mascot's, an ember stripe, the
  brand's diamond on the door, ember tail light, bone headlight, wheels
  whose spokes turn a step a frame), `drivenCells` seats the mascot in
  its cockpit (only what stands over the door line shows);
  `MascotCar.svelte` draws them, its wheels turning while `driving` by
  `MascotCar.css` alone, as the rotor steps: `cells.ts`'s `stepCells`
  splits the wheel turns into what they share (drawn once) and each
  turn's own cells (a `.car-turn` group, `--turn` its place), shown for
  its quarter of 280ms under `data-driving`, the first turn parked and
  under reduced motion. Guarded by `tests/car.spec.ts`.
  `mascot-capture.ts` grows the table into a Gaussian capture of our own
  (a cut stone of splats, a dark eye and an ember optic on both faces, three ember orbits),
  seeded; the build serves it at `CAPTURE_PATH` (the `siteFiles` plugin,
  never a copy in `public/`) and the docs' World
  section prints it. Read by `tests/splats.spec.ts`.
- `shared/ui/AdSlot.tsx` never evaluates the EthicalAds client on the
  critical path: the slot loads only when it approaches the viewport AND the
  document is loaded plus a beat (8s-after-load safety net), and the aside it
  lives in is `display: none` under lg — phones never fetch it. The gate is
  IntersectionObserver on purpose: Safari has no `requestIdleCallback`.

## Verification

- The root `AGENTS.md` gate, green before commit: the lint, the format,
  the types, the framework-free and component specs (`npm test`) and the
  build, all from the workspace root.
- The PWA on the built site: the Studio's head carries the manifest and
  the landing's and the docs' do not, Chrome finds the Studio installable,
  the landing registers no worker, and with the network cut the Studio
  opens (and a document from its hash) with the app mounted.
- Interactive checks in a real browser (agent-browser + screenshots) for
  anything visual or stateful (undo/redo walks, dialog focus, deep links).
- The video path on the built site (`npm run preview`): the player seeked by
  synthetic `hf-seek` events gives identical bytes for identical times, the
  dialog's download opened from disk matches the player at the same time,
  and `npx hyperframes lint`/`render` accept the file. A reel seeked the
  same way shows the right clip, layers and mask state per time, requests
  no frames while directed, and its composition renders to an MP4 as long
  as the cut whose frames differ across the transitions.
- iOS: walk the built site in WebKitGTK (below) at an iPhone's size
  (390x844, an iPhone user agent) and an iPad's (1180x820, the Studio):
  no error on the landing, the docs or the Studio (a pass-through proxy
  that puts an error recorder first in each page's head reads them back,
  since classic WebDriver has no console), every brand moment playing
  home. A real device or the iOS Simulator remains the check for touch,
  audio and input zoom.
- Other engines: when Playwright's WebKit/Firefox builds cannot be fetched,
  WebKitGTK's own WebDriver (`apt install webkit2gtk-driver xvfb`, then
  `xvfb-run WebKitWebDriver --port=4447` and a W3C session on
  `webkit2gtk-4.1/MiniBrowser --automation`) drives the built site over
  plain HTTP: the same checks — container units resolved in a layer's
  computed transform, the world's canvas and WebGL engines, the Studio
  protocol and `clock.seek`, the player's `ditherClock` determinism — pass
  there, which is Safari's engine.
- Perf probes use the canonical trailing-slash URLs (`/docs/`, `/studio/`)
  — the directories the build writes; static hosts may not answer the
  slashless forms.

## Child DOX Index

- `pages/AGENTS.md` — landing, docs, studio, play page contracts
- `widgets/workbench/AGENTS.md` — the docs previews' workbench: tools and
  keys, the stage coordinate system, the pointer surface, keyboard scope,
  the sanitized per-preview workspace, captures, the agent hand-off
- `widgets/source/AGENTS.md` — the docs previews' source files: the
  example, the kit's own files, tokens and prompt as tabs; edit, Run in
  the page (Solid's compiler, types removed, linked to the page's Solid
  and the kit), download as a zip

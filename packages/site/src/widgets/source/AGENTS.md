# widgets/source — the docs previews' source files and Run

## Purpose

Kobra's source panel for every docs preview: what the preview is made of,
as files a reader reads, edits, copies, downloads and runs in the page —
a real tool, never a mock.

## Ownership

The widget's components (`.svelte`, their props types in `props.ts`, their
styles in a `.css` beside each) live in this folder and its framework-free
model in `model/` (see `../../AGENTS.md`).

- `SourcePanel.svelte` — the panel: file tabs (a row that scrolls; while more
  files sit past its right edge it fades there, so a phone shows the row
  goes on), the toolbar (Revert, Copy, Download all as a zip, Run, whose
  outline is the site's `--edge`), the editor, Run's problems, a status
  line. Its inks are the theme's full ink or muted ink, never a fade of
  either (the gutter's numbers and the keyboard hint included).
- `Editor.svelte` — a textarea with a line gutter (native undo, IME, screen
  readers); Tab / Shift+Tab indent the selected lines, Escape hands the
  next Tab back to the page (never a keyboard trap), Enter keeps the
  indent, ⌘/Ctrl+Enter runs; the gutter follows the textarea's scroll.
- `RunView.svelte` — a run's component mounted inside a
  `<svelte:boundary>`: what it throws shows in the preview, not as a
  broken page.
- `model/snippet.ts` — pure, framework free: a snippet's kind
  (`snippetKind`: a whole `.svelte` component, a fragment of markup, `ts`,
  `css`, `sh`; a component comes back without the newline its file ends
  with) and a fragment completed into the whole `.svelte` component a
  reader takes (`asSvelte`: the kit exports its markup uses imported in an
  instance script, after what it imports itself, which is kept). A
  stylesheet has no place in a fragment (it goes in a comment, or in a
  snippet of its own).
- `model/files.ts` — pure: what reads the kit's files: the kit index as export
  → file (`kitIndex`, `loadKitIndex`), `resolveKitFile`, the kit files an
  example imports (`kitFilesOf`), file names (`exampleName`), `prompt.md`
  (`promptFor`).
- `model/compile.ts` — pure but for one fetch: Svelte's own compiler
  (`svelte/compiler`, loaded on a reader's first Run: `compiler()`), a
  `.svelte` component or a TypeScript module (wrapped as a module script,
  so its types go and its runes compile) compiled for the browser,
  imports/exports linked into a function body evaluated with the page's
  modules (`linkModule`, `evaluate`), CSS Modules (`cssModule`: classes
  renamed, the names a file reads mapped), tokens scoped to one preview
  (`scopeTokens`). What that compiler needs from the build is
  `build/run-compiler.ts`.
- `model/run.ts` — the linker: the page's own Svelte (`svelte`,
  `svelte/attachments`, `svelte/reactivity`, `svelte/internal/client`,
  which every compiled component calls), the packages the kit's files
  import (`PACKAGES`), and the kit. `model/svelte-internal.d.ts` types
  the internal module for it.

## Local Contracts

- Mounted by `pages/docs/DemoCard.svelte` (loaded on the Code tab's first open,
  then kept so edits survive the Preview tab) with the snippet as written,
  `docsFiles` as `translate` (the snippet in the reader's styling system),
  the styling system and the
  card's `SourceContext` (section, place, title, line, URL, install steps).
- Files: the example (`<Section>Example.svelte`, a whole component or a
  fragment completed with its imports (what it imports already kept as
  written), in the reader's styling system;
  non-component snippets keep their language: `.sh`, `.ts`, `.css`), the
  stylesheet it imports on CSS or CSS Modules, the kit's own
  source for each kit export it imports, the kit's tokens
  (`engine/theme.css`) and `prompt.md`. Kit files are the repo's, served
  by the build under `KIT_SRC` (`kit/src/svelte/`) with a recursive `files.json`
  listing (`kitSources`, `build/kit-sources.ts`; the path and which
  files count are one rule, `src/shared/lib/kit-sources.ts`) — never a copy kept by hand.
  The kit is served as its files import each other (`svelte/`,
  `engine/`, `tailwind/`); `KIT_ENTRY` names its public entry,
  `kitIndex` maps its exports to files relative to it, and
  `resolveKitFile` resolves a kit import against its importer's folder,
  across those folders. Zip paths mirror the install: the example and
  prompt at the root, kit files under `dither-kit/`
  in their folders.
- Edits are kept per file (the example's per styling
  system); a tab marks an edited file; Revert restores the original.
- Run (in any styling system: Tailwind, CSS, CSS Modules): an example that
  edits only itself links to the page's kit (the very modules the docs run
  on). Once a kit file is edited, or the example imports a kit file by its
  path, the example links to a kit evaluated from its source — the edits
  and every kit file the run reaches — so a compound component and its
  contexts (chart, series, field, drawer) share one set of modules.
  Problems come back located (`file line:col`, a click opens the file at
  the place); the last good run stays up. The result replaces the demo in
  the preview (shown above the source while it runs) until "Restore the
  demo"; its CSS lives in one `<style>` per card; edited tokens apply to
  that preview only.
- Every example runs as written: it declares every name it reads (its
  state, its handlers, its data: the module is the demo), elides nothing,
  sizes the box a
  filling surface stands in, and asks only for files the site holds
  (`public/` or what the build writes beside the pages). What is not a
  component (a command, a module, a stylesheet) is told apart by
  `snippetKind`, the rule Run itself reads.
- A new kit import from a package must be linkable: the spec holds
  `PACKAGES` to every name the kit's files import.
- Sounds (`shared/lib/sound.ts`): tab and toolbar taps, copy.

## Verification

- `tests/source.spec.ts` (root, `rs test`): a snippet's kind, `asSvelte`,
  the zip read back entry by entry (CRC-32 included), linking, scoped
  tokens, CSS Modules.
- `tests/site/source.spec.ts` (Vitest; `SourceCards.svelte` stands
  cards in a section and in a bleeding family): the kit's served sources
  and its index, every kit file compiled with each package name it
  imports linked, and a DemoCard opened to its files: the add line, the
  demo mounted as it nears, an edit run and a kit file edited, a broken
  file located, what a run throws shown, the CSS and CSS Modules runs,
  tokens edited, a stored system the site no longer writes, the file
  tabs by keyboard, revert and the editor's Tab and Escape.
- `tests/site/docs-snippets.spec.ts` (Vitest; every card stands as
  `CardMark.svelte`, each pack shown section by section by
  `PackShown.svelte`): every docs snippet compiled in every styling
  system, written in Svelte (never another framework's notation), its kit
  names imported, its add line naming kit components, every name it
  reads bound, nothing elided and every file it asks for held by the
  site.
- Browser walk (`npm run dev` or a built site): `/docs/switch` and
  `/docs/button` (tabs by keyboard, edit and Run, a kit file edited,
  tokens edited, CSS and CSS Modules runs, the zip, copy); `/docs/area`
  (a chart part edited and the chart drawn); a 390px phone and the light
  theme. `npm run walk` Runs every example in every styling system and
  counts what stops.

## Child DOX Index

- none

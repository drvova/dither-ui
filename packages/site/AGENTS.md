# site — the site on SvelteKit

## Purpose

The site (landing, docs, Studio, the player page) on Svelte 5 and
SvelteKit 3: the package the root's `npm run dev`, `build` and `preview`
run, and the one the Pages workflow deploys. Every page is prerendered to
a static file. Paths here are from this package's root; another package's
are from the repository's.

## Ownership

- Owns the SvelteKit package: `vite.config.ts` (the build's Vite
  plugins and SvelteKit's own options, passed to its plugin as Kit 3
  takes them: adapter-static, the prerender), `build/` (the
  alias table, the plugins, the post-build), `public/` (the static files a
  build copies as they are), `src/app.html`, `src/hooks.server.ts`,
  `src/hooks.client.ts`, `src/routes/`, and the specs in `tests/`.
- Owns how the app is written in Svelte (Local Contracts below). What the
  app's layers, pages and widgets must do is owned by `src/AGENTS.md` and
  its children. `src/` is ONE tree: a component and the framework-free
  model it stands on sit at the same FSD path (`X.svelte` beside `x.ts`),
  and a framework-free module (no Svelte, no DOM at load) is what the
  workspace's `rs test` can import.
- Does not own the kit (`packages/dither-kit/AGENTS.md`), the styling
  rewriter (`packages/restyle/AGENTS.md`), the tasks its build and
  post-build call (`packages/tasks/AGENTS.md`), the bridge or the add
  command it serves (`packages/bridge/AGENTS.md`,
  `packages/add/AGENTS.md`): it imports each by its package name and
  declares it in `package.json`.

## Local Contracts

- Node 24 or newer (`package.json` `engines`), the workspace's one Node.
- One alias, `@/` for this package's `src/` (`build/aliases.ts`, the
  table the build and the component specs resolve by; the root
  `tsconfig.json` `paths` says the same to the type checker and
  `rstack.config.ts` to the framework-free specs), and the reader's
  `@dither-kit`, which only the docs' examples import (`build/aliases.ts`
  and `tsconfig.json` make it `@dither-ui/kit`). Every other package is
  imported by name: `@dither-ui/kit` (the Svelte layer),
  `@dither-ui/kit/engine` (the engine's API, what a framework-free module
  takes values from), `@dither-ui/kit/<layer>/<file>` with its extension,
  `@dither-ui/restyle`, `@dither-ui/tasks`. `tests/workspace.spec.ts` at
  the root holds it.
- One type program, the root's `tsconfig.json`: this package has none of
  its own. `npm run sync` (`svelte-kit sync`, which the root's `typecheck`
  runs first) writes `.svelte-kit/`, whose `./$types` the program reads
  through `rootDirs`; `svelte-check` reads the `.svelte` files.
- One stylesheet: `src/app.css` imports the site's own
  (`src/app/styles.css`, then its print sheet `src/app/print.css`) and
  tells Tailwind where this app's and the kit's classes are. No token or
  material is restated here.
- Every page prerendered by adapter-static into `.output/public`
  (`routes/+layout.ts`: `prerender`, `trailingSlash = "always"`, a page a
  folder's `index.html`; a link to nothing or a missing id fails the
  build, `vite.config.ts`) and hydrated whole, standard
  SvelteKit (the user's call: no islands), save the landing's parts whose
  code comes later (`pages/landing/Later.svelte`, `parts.ts`): printed by
  the server in place, hydrated where they stand as they near the view
  (`src/pages/AGENTS.md`). Components therefore render on
  a server: nothing touches `window`, `document` or a canvas outside
  `onMount`, an effect, an attachment or an event handler, and nothing a
  page renders there reads the clock or a random source, so a build with
  no change writes the same bytes. Every link is a document load
  (`data-sveltekit-reload` on the body), so the page transition stays the
  stylesheet's cross-document one.
- The shell every page shares is `src/app/shell.ts` (from
  `pages/docs/heads.ts`, `app/page-reveal.ts`, `app/install-files.ts`,
  `shared/lib/theme.ts`): `data-page` on `<html>` from the request's path,
  the icons, the display face's preload on the pages that set it
  (`DISPLAY_FACE`), the stored theme on the pages that turn with it
  (`TURNS_WITH_THEME`), the expect link that holds the first frame to the
  `#page-end` marker, the speculation rules and the marker.
  `hooks.server.ts` stamps it into `app.html`'s `%dither.*%` slots.
  `hooks.client.ts` (`init`) runs before the page hydrates: the hand
  (`shared/lib/hand.ts`), a legacy hash address sent to its route
  (`shared/lib/legacy.ts`), and the wait for the page's stylesheets
  (`app/sheets-ready.ts`). A
  page's own head is `pages/docs/PageHead.svelte` over `pageTags` (the one
  head table), every tag written by `tagHtml`
  (`pages/docs/share-cards.ts`), the one writer of a head tag. No script
  moves anything.
- A part never imports `$app/*`: the base path comes from
  `shared/lib/routes.ts` (`routePath`, `assetPath`, `appPathname`), so a
  part mounts in a spec as on a page. Parts import each other by path,
  never through a slice's `index.ts`, whose exports are the slice's
  framework-free modules.
- `BASE_PATH` sets SvelteKit's `paths.base` for a project-page deploy; the
  post-build reads it too.
- The missing page is the route `routes/404.html/` (`trailingSlash =
  "never"`, so it is written as `404.html`, the file a static host serves
  for any other address), its head and `pages/landing/MissingPage.svelte`:
  noindex, its own `data-page="missing"`. `routes/+error.svelte` (what dev
  and a client-side miss show) renders that route.
- The prerender's crawl lets through, by name in `vite.config.ts`, the
  files the post-build writes (`MADE_AFTER_THE_PAGES`); every other 404
  or missing id fails the build.
- The docs are `routes/docs/+page.svelte` (the front) and
  `routes/docs/[section]/+page.svelte`, whose `+page.ts` lists every
  section as an `entries` id and loads the section's pack
  (`pages/docs/pack-loaders.ts`). An example is
  `pages/docs/<pack>/examples/<id>.svelte`, the file a reader copies: it
  imports `@dither-kit`; its `<script module lang="ts">` imports the
  component its meta names and `defineExample`
  (`@/shared/lib/example`) and holds `export const meta =
  defineExample({...})`, its instance script imports only the kit's
  other names. A pack imports each example twice, as a component and as
  `?raw`, which `exampleCatalog` serves without its meta (`stripMeta`):
  the code a card shows is the file a reader takes.
- A stored choice (theme, sounds, styling) is read from `onMount` where
  it shows, never while a part renders: the server prints the defaults,
  and a part that reads a reader's choice while it hydrates writes other
  markup than the page holds.
- What the shared UI and stores look like in Svelte: a part's props type
  lives in its slice's `props.ts` (`shared/ui/props.ts`,
  `widgets/site-header/props.ts`), a field is `modelValue` with
  `onUpdateModelValue`; `shared/ui/` has no index, a part is imported by
  its file. A store that a framework-free module reads is a plain value
  with watchers (`shared/lib/sound.ts`, `shared/lib/restyle.ts`), and its
  Svelte reading is a separate `createSubscriber` module
  (`sound-switch.ts`, `styling-choice.ts`), so `play` and `styling()`
  stay importable by `rs test`. A browser-only heavy part (a shader, the
  model parsers) loads with `{#await import(...)}` inside an `{#if}` that
  `onMount` opens; on the landing, through `Later` (`src/pages/AGENTS.md`).
- A component's scoped styles are `<Name>.css` beside it, nested under a
  root hook class `<kebab-name>-scope`.
- The figures the site states (the kit's `Dither*` components, the docs'
  sections and each family's size) are counted once, in `build/facts.ts`,
  and every module takes them as `#dither-facts` (this package's
  `imports`): under Node the module itself, counting as it loads; in Vite
  its plugin, `siteFacts`, answers with the numbers inlined.
- The README's banner (`.github/readme/brand.svg`) is the hero's moment
  written by `@dither-ui/tasks`'s `brandSvg`: `tests/readme-art.spec.ts`
  writes it (`npm run readme:art` at the root) and fails while the file
  drifts.
- Vite plugins, each a file in `build/`: `facts.ts` (above),
  `utilities.ts` (the utility map the rewriter reads, compiled by
  `@dither-ui/restyle/utility-map` from the folders `utility-sources.ts`
  names, which `rstack.config.ts` reads too), `kit-sources.ts` (the kit's
  own source with `files.json`, by the one rule and the one path,
  `KIT_SRC`, in `@/shared/lib/kit-sources`), `site-files.ts` (the crawler
  files, the install files, the mascot capture and the bridge file, each
  from its builder in `src/`), `catalog.ts` (`exampleCatalog`: every
  example's `?raw` without its meta, and the catalog the Studio reads),
  `props.ts` (`kitProps`: `virtual:dither-props/<Component>`, each kit
  component's API table off its props type; `kitPropRows(edits)` reads
  the kit with a file's text replaced, for the docs-api spec),
  `kit-add.ts` (`kitAdd`: the add command, its manifest and the kit
  stylesheet), `standalone.ts` (the worker and the single-file
  player) and `chunk-modules.ts` (`.vite/chunks.json` in SvelteKit's
  client output, never in the site: the source modules of every chunk,
  which the first-load budget, `tests/site/budget.spec.ts`, reads).
  `vite.config.ts` runs them all; the component specs
  (`vitest.config.ts`) the ones a part imports from.
- The post-build (`build/postbuild.mjs`: the share-card renderer over
  `og-page.ts` and `og-shell.html`, every card, each section's embed
  lede, the agent registry off the mounted Studio, the baked kit
  canvases; drawing code in `@dither-ui/tasks`) needs Chromium and the
  pages it reads.

## The port

The site was SolidStart; its last build and source stand as the
reference the port is held to (the user's call: the old build as
reference, every page compared in Chromium, the fixtures deleted at the
end). The SvelteKit site grows page by page to the same markup, classes,
ARIA, keyboard and canvas output: the shared UI, the header and the
missing page, the landing, the docs and their tooling (examples written
once in Svelte, their API tables off the kit's props, the add command's
manifest, Run on Svelte's compiler), the Studio (its stores on runes) and
the player, the service worker. Each comes back with the specs that held
its Solid page, read over the `.svelte` source and the built site. Every
page stands and `npm run build` is `vite build` then the post-build.

## Work Guidance

- The rules of the look, the copy and the slop bans in the root
  `AGENTS.md` and `DESIGN.md` hold here as written.

## Verification

- At the root: `npm run typecheck` (`svelte-kit sync`, `tsc`, then
  `svelte-check`) and `npx rs test` (Rstest: this package's
  framework-free specs, `tests/*.spec.ts`, with every other package's).
- Here: `npm test` (Vitest: `tests/site/`, in jsdom on Svelte's browser
  build; `tests/site/css-motion.spec.ts` bundles its page,
  `css-motion-page.ts` over `CssMotionPiece.svelte`, and reads it in
  Chromium) and `npm run build` (the prerender; a link to nothing fails
  it). A spec mounts a part with `@testing-library/svelte` (`render`,
  its `fireEvent`); a snippet, a held value or two parts in one tree go
  through a small helper `.svelte` beside the specs (`Controlled.svelte`
  holds a `modelValue` as its page would). `heads.spec.ts`,
  `page-reading.spec.ts`, `budget.spec.ts` (each page's first load
  of script, gzipped, against its budget) and `hydrate.spec.ts` (each
  page hydrates over its bytes in Chromium with every choice a reader
  keeps set away from its default) also read the built pages when a
  build stands;
  the chart prints' move to files is checked once the post-build has
  drawn the cards (`og/home.png`).

## Child DOX Index

- `src/AGENTS.md` — the app's contracts: FSD layers, routing,
  editor/history/persistence contracts, a11y floor
  - `src/pages/AGENTS.md` — landing/docs/studio page conventions
  - `src/widgets/workbench/AGENTS.md` — the docs previews' workbench
  - `src/widgets/source/AGENTS.md` — the docs previews' source files and
    Run

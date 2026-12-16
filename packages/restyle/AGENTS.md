# restyle

## Purpose

What writes code for a reader in their styling system. A snippet or an
exported frame reaches it with Tailwind classes; this package rewrites it
with a stylesheet the file imports, or CSS Modules, from the declarations
Tailwind's own compiler gives each class. Paths here are from this
package's root.

## Ownership

- `src/index.ts`: the rewriter, the package's entry (`@dither-ui/restyle`),
  framework free and safe in a browser. One markup, Svelte: `class="… {e}"`,
  `class={e}` (strings, arrays, objects, template literals), a static
  `style` folded into the rule; scripts, styles, comments and expression
  tags skipped; the import in the instance script (one written when the
  file has none). `restyleSvelte(code, system, name)` gives the code and
  the stylesheet it imports, `restyle(code, system)` the two as one text.
  Also `compileUtilities`, the styling systems (`STYLINGS`: `tailwind`,
  `css`, `modules`), their labels, `isStyling`, and the `UtilityMap`,
  `UtilityRule`, `Sheet` types.
- `src/utility-map.ts` (`@dither-ui/restyle/utility-map`), Node only:
  `buildUtilityMap(dirs)` scans the folders a caller names and compiles
  every class candidate, and `utilityMap(sources)` is the Rsbuild plugin
  that hands the result to a build as the virtual module
  `virtual-dither-utilities` (the site's Vite plugin wraps the same
  builder).
- `src/utilities.d.ts`: the type of the virtual module.
- Does not own the vocabulary: the caller names the folders whose classes
  count (the site's `packages/site/build/utility-sources.ts`; for the
  specs, the root's `rstack.config.ts` adds this package's `tests/`).

## Local Contracts

- A class binding's class strings are named only where they stand in
  class position (the bare string, array items, object keys, a ternary's
  arms, the right of `&&`): a string in a condition stays the value it is.
- Depends on `@dither-ui/kit` only, for one file: the kit's token mapping and
  dark variant are read from `@dither-ui/kit/tailwind/kit.css`, found through
  the kit's `exports` (one source of truth). It never names the site
  (`tests/workspace.spec.ts` at the root).
- Two entries, not one: the rewriter runs in the page, while the utility
  map (Tailwind's compiler, the file system) runs in Node. One entry would
  pull the Node half into every browser bundle that imports the rewriter.
- `src/index.ts` imports `virtual-dither-utilities`: whoever bundles it
  supplies the module, with `utilityMap` (Rsbuild, Rstest) or a plugin
  over `buildUtilityMap` (Vite). Config files load `utility-map.ts` under
  Node's own TypeScript, so its run-time imports carry `.ts`.
- A CSS Module is read as `styles`, or, where the file's code already
  names something so (its comments aside), the first of `styles2`,
  `styles3`… it leaves free: the rewrite never shadows a reader's own name.
- The theme is inlined (spacing, radii, breakpoints become values) while
  the kit's tokens stay `var(--foreground)`-style references: the contract
  an app themes through.

## Work Guidance

- A snippet idiom the rewriter mangles gets a rule in `src/index.ts` and a
  case in `tests/restyle.spec.ts`.

## Verification

- `npx rs test packages/restyle` at the root: `tests/restyle.spec.ts`
  (the map's shape, each styling system on Svelte markup). The spec reads
  the vocabulary the workspace's `rstack.config.ts` compiles: the site's
  folders and the class strings the spec itself writes.

## Child DOX Index

- none

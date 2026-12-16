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
  `useScreen`, `useDitherMatrix`, and `DitherScreenProps`).
  Ported: `DitherImage`, `DitherScreen`.
- `tests/svelte/`: the component specs (Vitest, jsdom), each with the
  Solid twin's cases and a case mounting both layers on the same input
  that must upload the same bytes.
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
- A props type a reader imports is exported from a `.ts` module, never
  from a `.svelte` file's module script: `tsc` reads a `.svelte` import
  as svelte's ambient module and sees no named exports.

## Work Guidance

## Verification

- `npm test -w @dither-ui/kit-svelte` (Vitest): the component specs,
  parity with the Solid layer included.
- `npm run typecheck` at the root: `tsc`, then `svelte-check` over the
  `.svelte` files.

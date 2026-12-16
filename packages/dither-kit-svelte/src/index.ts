// The kit's Svelte layer: the components, each with its `<Name>Props`, and
// the engine's public API handed on whole.
export * from "@dither-ui/kit/engine"
import type { DitherImageOptions } from "@dither-ui/kit/engine/image.ts"
import type { Classed } from "./runtime/props"

export type DitherImageProps = Classed<DitherImageOptions>
export { default as DitherImage } from "./DitherImage.svelte"
export { default as DitherScreen } from "./DitherScreen.svelte"
export type { DitherScreenProps } from "./runtime/screen.svelte"

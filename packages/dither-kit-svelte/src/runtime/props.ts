/** A Svelte component's props: its options and, like every component of
 * the layer, the classes its root element takes. */
export type Classed<Options> = Options & {
  /** @default undefined */
  class?: string
}

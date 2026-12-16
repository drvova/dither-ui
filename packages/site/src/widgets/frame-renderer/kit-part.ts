// A registry component as the canvas draws it: the kit's component by its
// export name, its model bound as the code export binds it (`modelOf`).
import type { Component } from "svelte"
import * as kit from "@dither-ui/kit"
import { componentEntry, modelOf } from "@/entities/widget"

type KitComponent = Component<Record<string, unknown>>

/** The kit's component of that export name. */
export const kitComponent = (is: string): KitComponent | undefined =>
  (kit as Record<string, unknown>)[is] as KitComponent | undefined

/** A model's prop and callback, the value read from and written to `holder`. */
export function modelProps(is: string, holder: { model?: unknown }): Record<string, unknown> {
  const m = modelOf(componentEntry(is))
  if (!m) return {}
  return { [m.prop]: holder.model, [m.on]: (value: unknown) => (holder.model = m.carries ? value : false) }
}

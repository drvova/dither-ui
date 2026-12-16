// What a `DitherField` tells the control inside it: the id its label points
// at, its label's own id (for a control that names itself by it and by its
// own text), the id of its help text, and whether it holds an error.

import { getContext, setContext } from "svelte"

export type FieldContext = {
  controlId: () => string
  labelId?: () => string | undefined
  describedBy: () => string | undefined
  invalid: () => boolean
}

const KEY = Symbol("dither-field")

export const provideField = (field: FieldContext): FieldContext => setContext(KEY, field)
export const useField = (): FieldContext | null => getContext<FieldContext | undefined>(KEY) ?? null

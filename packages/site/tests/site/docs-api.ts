// What the specs read of the Svelte kit by the type checker: every prop each
// component takes and whether a value fits it (`registry-props.spec.ts`),
// read the way the docs' API tables read them (`build/props.ts`).
import { join } from "node:path"
import ts from "typescript"
import { CATALOG } from "virtual-dither-catalog"
import { eachKitProp } from "../../build/props.ts"

export const SITE = join(import.meta.dirname, "../..")
export const DOCS = join(SITE, "src/pages/docs")

/** A value a Studio setting may hand a prop: what the registry's kinds hold. */
type Plain = string | number | boolean | readonly string[]

export type Kit = {
  /** The props each component takes: what its `$props()` type declares, a
   * union's every shape's. */
  props: Map<string, Set<string>>
  /** Whether the component's prop takes the value, by its declared type
   * (`undefined`: the component takes no such prop). */
  accepts(component: string, prop: string, value: Plain): boolean | undefined
}

export function readKit(): Kit {
  let checker: ts.TypeChecker | undefined
  const types = new Map(
    [...eachKitProp((p) => ((checker = p.checker), [p.name, p.checker.getTypeOfSymbol(p.symbol)] as const))].map(
      ([name, props]) => [name, new Map(props)],
    ),
  )
  const typeOf = (value: string | number | boolean): ts.Type =>
    typeof value === "string"
      ? checker!.getStringLiteralType(value)
      : typeof value === "number"
        ? checker!.getNumberLiteralType(value)
        : value
          ? checker!.getTrueType()
          : checker!.getFalseType()
  const fits = (value: Plain, target: ts.Type): boolean => {
    // a generic component's `T` takes what its constraint does, or anything
    if (target.flags & ts.TypeFlags.TypeParameter) {
      const constraint = checker!.getBaseConstraintOfType(target)
      return !constraint || constraint === target || fits(value, constraint)
    }
    if (typeof value !== "object") return checker!.isTypeAssignableTo(typeOf(value), target)
    // a list fits an array of what each of its items fits
    return (target.isUnion() ? target.types : [target]).some((t) => {
      const item = checker!.isArrayType(t) ? checker!.getIndexTypeOfType(t, ts.IndexKind.Number) : undefined
      return item !== undefined && value.every((v) => fits(v, item))
    })
  }
  return {
    props: new Map([...types].map(([name, props]) => [name, new Set(props.keys())])),
    accepts(component, prop, value) {
      const type = types.get(component)?.get(prop)
      return type && fits(value, type)
    },
  }
}

/** The value a reader would set a prop to, where the component's docs
 * example states one (its `meta.states`, `virtual-dither-catalog`): the
 * second value the specs change a setting to before any they make up. */
export const stated = (component: string, prop: string): unknown =>
  CATALOG.find((e) => e.component === component)?.states.find((s) => prop in s)?.[prop]

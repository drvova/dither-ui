// The text a reader copies of a docs example (`build/catalog.ts`,
// `stripMeta`): the example without its `<script module>`, the kit names
// that script imported moved into the instance script's import of the kit,
// so the copy still imports everything it uses.
import { describe, expect, it } from "rstack/test"
import { stripMeta, written } from "../build/catalog.ts"

const MODULE = `<script module lang="ts">
  import { defineExample } from "@/shared/lib/example"
  import { DitherButton } from "@dither-kit"

  export const meta = defineExample({ component: DitherButton, title: "Button" })
</script>

`

describe("stripMeta", () => {
  it("joins the component to the instance script's kit import", () => {
    const text = `${MODULE}<script lang="ts">
  import { DitherCard } from "@dither-kit"

  let on = $state(false)
</script>

<DitherCard><DitherButton>Go</DitherButton></DitherCard>
`
    expect(stripMeta(text)).toBe(`<script lang="ts">
  import { DitherButton, DitherCard } from "@dither-kit"

  let on = $state(false)
</script>

<DitherCard><DitherButton>Go</DitherButton></DitherCard>
`)
  })

  it("writes the kit import when the instance script has none", () => {
    const text = `${MODULE}<script lang="ts">
  let on = $state(false)
</script>

<DitherButton onclick={() => (on = !on)}>Go</DitherButton>
`
    expect(stripMeta(text)).toBe(`<script lang="ts">
  import { DitherButton } from "@dither-kit"
  let on = $state(false)
</script>

<DitherButton onclick={() => (on = !on)}>Go</DitherButton>
`)
  })

  it("writes the instance script when the example has none", () => {
    expect(stripMeta(`${MODULE}<DitherButton>Go</DitherButton>\n`)).toBe(`<script lang="ts">
  import { DitherButton } from "@dither-kit"
</script>

<DitherButton>Go</DitherButton>
`)
  })

  it("leaves an example with no module script as written", () => {
    const text = `<script lang="ts">\n  import { DitherButton } from "@dither-kit"\n</script>\n\n<DitherButton>Go</DitherButton>\n`
    expect(stripMeta(text)).toBe(text)
  })
})

// A kit component's default as its props destructuring writes it.
describe("a default as written", () => {
  it("reads numbers with separators, strings, booleans, and nothing else", () => {
    expect(written("30_000")).toBe(30000)
    expect(written("4")).toBe(4)
    expect(written("-0.5")).toBe(-0.5)
    expect(written('"blue"')).toBe("blue")
    expect(written("'blue'")).toBe("blue")
    expect(written("false")).toBe(false)
    expect(written("Date.now()")).toBeUndefined()
  })
})

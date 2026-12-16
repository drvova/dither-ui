// An example component as its card shows it for the props the page's
// pickers set: the props statement gone, each read written as its value,
// its default, or (an attribute with neither) left out.
import { describe, expect, it } from "rstack/test"
import { exampleCode } from "@/pages/docs/example-code"

const TERMINAL = `<script lang="ts">
  import { DitherFaultyTerminal, type DitherColor } from "@dither-kit"

  let props: {
    tint?: DitherColor
    scale?: number
    dither?: number
    colors?: string[]
  } = $props()
</script>

<div class="relative h-56">
  <DitherFaultyTerminal
    tint={props.tint ?? "green"}
    scale={props.scale ?? 1.5}
    dither={props.dither}
    colors={props.colors ?? ["#5227FF", "#7CFF67"]}
  />
</div>
`

describe("an example's code", () => {
  it("writes each prop's default where the page sets none", () => {
    const code = exampleCode(TERMINAL)
    expect(code).toContain('<script lang="ts">\n  import { DitherFaultyTerminal')
    expect(code).toContain('tint="green"')
    expect(code).toContain("scale={1.5}")
    expect(code).toContain('colors={["#5227FF", "#7CFF67"]}')
    expect(code).not.toContain("dither=")
    expect(code).not.toContain("props")
    // the blank line over the props goes with them: the script ends on its imports
    expect(code).toContain('type DitherColor } from "@dither-kit"\n</script>')
  })
  it("writes the values the pickers set, strings as the attribute's own", () => {
    const code = exampleCode(TERMINAL, { tint: "blue", dither: 1, colors: ["#FF3D2E"], scale: undefined })
    expect(code).toContain('tint="blue"')
    expect(code).toContain("dither={1}")
    expect(code).toContain('colors={["#FF3D2E"]}')
    expect(code).toContain("scale={1.5}")
  })
  it("takes the props statement whole, a type with a function in it too", () => {
    const code = exampleCode(
      '<script lang="ts">\n  let props: { on?: (n: number) => void; n?: number } = $props()\n</script>\n\n<p>{props.n ?? 2}</p>\n',
    )
    expect(code).toBe('<script lang="ts">\n</script>\n\n<p>{2}</p>\n')
  })
  it("refuses a read with neither a value nor a default outside an attribute", () => {
    expect(() =>
      exampleCode('<script lang="ts">\n  let props: { a?: string } = $props()\n</script>\n\n<p>{props.a.length}</p>\n'),
    ).toThrow()
  })
  it("refuses a component that takes no props", () => {
    expect(() => exampleCode("<p>hi</p>\n")).toThrow()
  })
})

// The typography family against its Solid twins: the same props and
// children render the same markup, and a prop changed later changes both.
import { describe, expect, it } from "vitest"
import SolidBlockquote from "@dither-ui/kit/solid/Blockquote.tsx"
import SolidHeading from "@dither-ui/kit/solid/Heading.tsx"
import Blockquote from "../../src/typography/Blockquote.svelte"
import Heading from "../../src/typography/Heading.svelte"
import { both, layers, markup, type Props } from "../support/parity"

const pair = (solid: unknown, svelte: unknown) => layers(solid as never, svelte as never)

describe("Blockquote", () => {
  it.each<Props>([{}, { class: "mt-4 text-foreground" }])("renders as its Solid twin, %o", async (props) => {
    const [want, got] = await both(pair(SolidBlockquote, Blockquote), async (layer) =>
      markup((await layer.mount({ props, children: "Ship it." })).container),
    )
    expect(got).toBe(want)
    expect(got).toContain("<blockquote")
  })
})

describe("Heading", () => {
  it.each<Props>([{}, { level: "1" }, { level: "3", size: "4" }, { level: "6", class: "text-ember" }])(
    "renders as its Solid twin, %o",
    async (props) => {
      const [want, got] = await both(pair(SolidHeading, Heading), async (layer) =>
        markup((await layer.mount({ props, children: "Title" })).container),
      )
      expect(got).toBe(want)
    },
  )

  it("follows a new level as its Solid twin does", async () => {
    const [want, got] = await both(pair(SolidHeading, Heading), async (layer) => {
      const m = await layer.mount({ props: { level: "2" }, children: "Title" }, ["level", "size"])
      await m.set({ level: "4", size: "1" })
      return markup(m.container)
    })
    expect(got).toBe(want)
    expect(got).toMatch(/^<h4/)
  })
})

// @rstest-environment jsdom
import { describe, expect, it } from "rstack/test"
import { bytesToBase64, fromBase64Url, toBase64Url } from "@/shared/lib/base64"
import { crc32 } from "@dither-ui/kit/engine/png.ts"
import { zip } from "@/shared/lib/files"
import { compiler, CompileError, cssModule, evaluate, linkModule, scopeTokens } from "@/widgets/source/model/compile"
import { exampleName, kitFilesOf, kitIndex, promptFor, resolveKitFile } from "@/widgets/source/model/files"
import { asSvelte, snippetKind } from "@/widgets/source/model/snippet"

// The kit names these snippets use (a page hands `asSvelte` its whole index).
const KIT_NAMES = new Set(["DitherButton", "DitherSlider", "DitherSwitch", "bayerMatrix"])

const SWITCH = `<script lang="ts">
  import { DitherSwitch } from "@dither-kit"

  let bloom = $state(true)
</script>

<label class="flex items-center justify-between gap-4">
  <span class="text-[13px]">Bloom on hover</span>
  <DitherSwitch bind:modelValue={bloom} label="Bloom on hover" color="blue" />
</label>
`

const SLIDER = `<DitherSlider modelValue={4} />\n<p>{bayerMatrix(4).length}</p>`

describe("source files", () => {
  it("tells a snippet's kind", () => {
    expect(snippetKind(SWITCH)).toBe("file")
    expect(snippetKind(SLIDER)).toBe("fragment")
    expect(snippetKind("{#if on}<p>on</p>{/if}")).toBe("fragment")
    expect(snippetKind("npm install three")).toBe("sh")
    expect(snippetKind(":root {\n  --ring: red;\n}")).toBe("css")
    expect(snippetKind('import { toast } from "@dither-kit"\n\ntoast("Saved")')).toBe("ts")
  })

  it("completes markup alone into a component that imports the kit names it uses", () => {
    expect(asSvelte(SLIDER, KIT_NAMES)).toBe(
      `<script lang="ts">\n  import { DitherSlider, bayerMatrix } from "@dither-kit"\n</script>\n\n${SLIDER}`,
    )
    // a file is whole already, without the newline that ends it; other languages stay as written
    expect(asSvelte(SWITCH, KIT_NAMES)).toBe(SWITCH.trimEnd())
    expect(asSvelte("npm install three", KIT_NAMES)).toBe("npm install three")
    expect(asSvelte("<p>plain</p>", KIT_NAMES)).toBe("<p>plain</p>")
  })

  it("reads the kit's index and resolves its imports, components and runes modules included", () => {
    const files = [
      "svelte/index.ts",
      "svelte/controls/Button.svelte",
      "svelte/runtime/field.svelte.ts",
      "engine/api.ts",
      "engine/pixel.ts",
    ]
    expect(resolveKitFile("./controls/Button.svelte", files, "svelte/index.ts")).toBe("svelte/controls/Button.svelte")
    expect(resolveKitFile("./field", files, "svelte/runtime/props.ts")).toBe("svelte/runtime/field.svelte.ts")
    expect(resolveKitFile("../../engine/pixel", files, "svelte/controls/Button.svelte")).toBe("engine/pixel.ts")
    const index = kitIndex(
      `export * from "../engine/api.ts"\nexport { default as DitherButton } from "./controls/Button.svelte"\nexport type { ButtonProps } from "./controls/props"\nexport { type FieldApi, useField } from "./runtime/field.svelte"`,
      files,
      "svelte/index.ts",
    )
    expect([...index]).toEqual([
      ["DitherButton", { file: "svelte/controls/Button.svelte", name: "default" }],
      ["useField", { file: "svelte/runtime/field.svelte.ts", name: "useField" }],
    ])
    expect(
      kitFilesOf(`<script>\n  import { DitherButton, type X } from "@dither-kit"\n</script>`, index, files),
    ).toEqual(["svelte/controls/Button.svelte"])
  })

  it("names the example's file and briefs an agent in Svelte", () => {
    expect(exampleName("switch", 1, "file")).toBe("SwitchExample.svelte")
    expect(exampleName("area-chart", 2, "fragment")).toBe("AreaChartExample2.svelte")
    expect(exampleName("install", 1, "sh")).toBe("install.sh")
    const prompt = promptFor(
      {
        title: "Switch",
        description: "A switch.",
        url: "https://dither-ui.com/docs/switch",
        install: "npm i",
        styling: "css",
      },
      [{ path: "SwitchExample.svelte", name: "SwitchExample.svelte", lang: "svelte", role: "example" }],
    )
    expect(prompt).toContain("Svelte 5")
    expect(prompt).toContain("`SwitchExample.svelte`")
    expect(prompt).not.toMatch(/Solid|StyleX|\.tsx/)
  })
})

describe("Run's compiler", () => {
  it("links a module's imports and exports into a body over require, exports live", () => {
    const linked = linkModule(
      "a.ts",
      `import * as $ from 'svelte/internal/client';\nimport D, { b, c as d } from "./b";\nimport "./c.css";\nexport { x as y } from "./x";\nexport * from "./all";\nexport const one = 1;\nexport function two() { return b + d + D }\nlet three = 3;\nexport { three };\nexport default function Comp() {}\nconst m = import.meta.env;`,
    )
    expect(linked.imports).toEqual([
      { spec: "svelte/internal/client", names: [] },
      { spec: "./b", names: ["default", "b", "c"] },
      { spec: "./c.css", names: [] },
      { spec: "./x", names: ["x"] },
      { spec: "./all", names: [] },
    ])
    const mods: Record<string, Record<string, unknown>> = {
      "svelte/internal/client": {},
      "./b": { default: 1, b: 10, c: 100 },
      "./c.css": {},
      "./x": { x: "x" },
      "./all": { z: "z", default: "no" },
    }
    const out = evaluate(linked, (spec) => mods[spec], { env: { DEV: false } })
    expect(out).toMatchObject({ one: 1, three: 3, y: "x", z: "z" })
    expect((out.two as () => number)()).toBe(111)
    expect(typeof out.default).toBe("function")
    expect(linked.body).toContain("__meta.env")
  })

  it("refuses an import its module does not provide, as a module would", () => {
    const linked = linkModule("a.ts", `import { nope } from "./b";\nexport const a = nope;`)
    expect(() => evaluate(linked, () => ({}))).toThrow(/does not provide an export named "nope"/)
  })

  it("compiles a component and a TypeScript module with Svelte's compiler, types gone", async () => {
    const compile = await compiler()
    const component = compile("SwitchExample.svelte", SWITCH)
    expect(component.imports.map((i) => i.spec)).toContain("@dither-kit")
    expect(component.imports.map((i) => i.spec)).toContain("svelte/internal/client")
    expect(component.body).toContain("SwitchExample")
    const module = compile(
      "field.svelte.ts",
      `export const n: number = 2\nexport let s = $state<number>(1)\ntype T = string`,
    )
    expect(module.body).not.toMatch(/: number|__dither_module|type T/)
    const out = evaluate(module, (spec) => (spec === "svelte/internal/client" ? { state: (v: unknown) => v } : {}))
    expect(out.n).toBe(2)
  })

  it("locates a problem in the file and line that has it", async () => {
    const compile = await compiler()
    let err: unknown
    try {
      compile("Broken.svelte", "<script>\n  let a = \n</script>\n<p>{a</p>")
    } catch (e) {
      err = e
    }
    expect(err).toBeInstanceOf(CompileError)
    const [p] = (err as CompileError).problems
    expect(p.file).toBe("Broken.svelte")
    expect(p.line).toBeGreaterThan(0)
    let moduleErr: CompileError | undefined
    try {
      compile("bad.ts", "export const x = = 1")
    } catch (e) {
      moduleErr = e as CompileError
    }
    expect(moduleErr?.problems[0]).toMatchObject({ file: "bad.ts", line: 1 })
  })

  it("scopes tokens and renames CSS Modules for one preview", () => {
    expect(scopeTokens(":root { --a: 1 }\n.dark { --a: 2 }\n.x { color: red }", "[data-run]")).toBe(
      "\n[data-run] { --a: 1 }\n.dark [data-run] { --a: 2 }\n[data-run] .x { color: red }",
    )
    const mod = cssModule(".row { display: flex }\n.row:hover .cell { color: red }", "h1")
    expect(mod.map).toEqual({ row: "row_h1", cell: "cell_h1" })
    expect(mod.css).toContain(".row_h1:hover .cell_h1")
  })
})

describe("files out", () => {
  it("checksums with CRC-32", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926)
  })

  it("writes bytes and text as base64 past a chunk, as Node does", () => {
    const bytes = Uint8Array.from({ length: 0x8000 * 3 + 7 }, (_, i) => (i * 131) & 255)
    expect(bytesToBase64(bytes)).toBe(Buffer.from(bytes).toString("base64"))
    const text = "théme ✓ ".repeat(9000)
    expect(toBase64Url(text)).toBe(Buffer.from(text).toString("base64url"))
    expect(fromBase64Url(toBase64Url(text))).toBe(text)
  })

  it("writes a zip every unzip reads", () => {
    const files = [
      { path: "SwitchExample.svelte", text: SWITCH },
      { path: "dither-kit/théme.css", text: ":root { --a: 1 }" },
    ]
    const bytes = zip(files, new Date(2026, 9, 23, 12, 30, 10))
    const view = new DataView(bytes.buffer)
    const end = bytes.length - 22
    expect(view.getUint32(end, true)).toBe(0x06054b50)
    expect(view.getUint16(end + 10, true)).toBe(2)
    let at = view.getUint32(end + 16, true)
    const dec = new TextDecoder()
    for (const f of files) {
      expect(view.getUint32(at, true)).toBe(0x02014b50)
      const size = view.getUint32(at + 24, true)
      const nameLength = view.getUint16(at + 28, true)
      const local = view.getUint32(at + 42, true)
      expect(dec.decode(bytes.subarray(at + 46, at + 46 + nameLength))).toBe(f.path)
      expect(view.getUint32(local, true)).toBe(0x04034b50)
      const data = bytes.subarray(local + 30 + nameLength, local + 30 + nameLength + size)
      expect(dec.decode(data)).toBe(f.text)
      expect(view.getUint32(at + 16, true)).toBe(crc32(data))
      at += 46 + nameLength
    }
  })
})

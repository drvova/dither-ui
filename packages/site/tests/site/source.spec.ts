// The docs previews' source panel: the kit's served sources, the compiler
// and the linker behind Run over the whole kit, and a DemoCard opened to
// its files, edited and run. The model's pure parts (a snippet's kind, the
// kit index, the linker, the zip) are framework free, held by
// `tests/source.spec.ts`; every docs example as Run takes it is held by
// `tests/site/docs-snippets.spec.ts`.
import { readFileSync } from "node:fs"
import { cleanup, fireEvent, render } from "@testing-library/svelte"
import { createRawSnippet, flushSync } from "svelte"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import { addCommand } from "@/shared/lib/add-command"
import { KIT_SRC } from "@/shared/lib/kit-sources"
import { restyleSvelte, setStyling } from "@/shared/lib/restyle"
import { STORAGE_KEYS } from "@/shared/config/storage"
import DemoCard from "@/pages/docs/DemoCard.svelte"
import { docsCode } from "@/pages/docs/snippet"
import { type Compile, type Compiled, compiler } from "@/widgets/source/model/compile"
import { KIT_ENTRY, loadKitIndex, resolveKitFile } from "@/widgets/source/model/files"
import { PACKAGES } from "@/widgets/source/model/run"
import { kitFiles } from "../../build/kit-sources"
import SourceCards from "./SourceCards.svelte"

// the build's own listing of the kit (`kitSources` in `build/kit-sources.ts`)
const KIT = await kitFiles()
const kitPaths = KIT.map((f) => f.file)
const read = (file: string) => readFileSync(KIT.find((f) => f.file === file)!.path, "utf8")
const KIT_INDEX = await loadKitIndex(async (f) => read(f), kitPaths, KIT_ENTRY)

const SWITCH = `<script lang="ts">
  import { DitherSwitch } from "@dither-kit"

  let bloom = $state(true)
</script>

<label class="flex items-center justify-between gap-4">
  <span class="text-[13px]">Bloom on hover</span>
  <DitherSwitch modelValue={bloom} onUpdateModelValue={(v) => (bloom = v)} label="Bloom on hover" color="blue" />
</label>
`
/** The file the panel shows: the snippet whole, without the newline that ends it. */
const SWITCH_FILE = SWITCH.trimEnd()

let compile: Compile
beforeAll(async () => {
  compile = await compiler()
}, 60000)

describe("the kit's served sources", () => {
  it("lists the kit as its files import each other", () => {
    expect(kitPaths).toContain("svelte/index.ts")
    expect(kitPaths).toContain("svelte/controls/Switch.svelte")
    expect(kitPaths).toContain("engine/api.ts")
    expect(kitPaths).toContain("engine/theme.css")
    expect(kitPaths).toContain("engine/pixel.ts")
    expect(kitPaths).toContain("tailwind/lib.ts")
    // the Tailwind layer gives its framework-free modules only; no other framework's files
    expect(kitPaths.filter((f) => /\.(tsx|vue)$|^(solid|stylex)\/|node_modules|^tailwind\/.*\.css$/.test(f))).toEqual(
      [],
    )
    expect(kitPaths).toEqual([...kitPaths].sort())
  })

  it("holds every file the Svelte kit's own files import", () => {
    const missing: string[] = []
    for (const f of KIT.filter((x) => x.file.startsWith("svelte/")))
      for (const m of readFileSync(f.path, "utf8").matchAll(/\b(?:from|import)\s*["'](\.[^"']+)["']/g))
        if (!resolveKitFile(m[1], kitPaths, f.file)) missing.push(`${f.file}: ${m[1]}`)
    expect(missing).toEqual([])
  })

  it("reads the kit's index as export name to the file that defines it", () => {
    expect(KIT_INDEX.get("DitherSwitch")).toEqual({ file: "svelte/controls/Switch.svelte", name: "default" })
    expect(KIT_INDEX.get("DitherAurora")).toEqual({ file: "svelte/backgrounds/Aurora.svelte", name: "default" })
    // a runes module, by the name it exports
    expect(KIT_INDEX.get("useDitherMatrix")).toEqual({
      file: "svelte/runtime/screen.svelte.ts",
      name: "useDitherMatrix",
    })
    // through the engine's API, which the index re-exports whole
    expect(KIT_INDEX.get("copyText")).toEqual({ file: "engine/copy-text.ts", name: "copyText" })
    // types are no value a file imports
    expect(KIT_INDEX.has("DitherSwitchProps")).toBe(false)
  })
})

describe("compile: Svelte's compiler, types gone, imports linked", () => {
  it("compiles every file of the Svelte kit, and links every name it imports from a package", async () => {
    // a package read here sets itself up on load (Threlte reads the screen's density)
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }))
    const failures: string[] = []
    const missing = new Set<string>()
    const packages = new Map<string, Record<string, unknown>>()
    const pkg = async (spec: string) => {
      if (!packages.has(spec)) packages.set(spec, spec in PACKAGES ? await PACKAGES[spec]() : {})
      return packages.get(spec)!
    }
    for (const f of KIT.filter((x) => x.file.startsWith("svelte/") && !x.file.endsWith(".css"))) {
      let out: Compiled
      try {
        out = compile(`/dither-kit/${f.file}`, read(f.file))
        new Function("require", "exports", "module", "__meta", out.body)
      } catch (e) {
        failures.push(`${f.file}: ${(e as Error).message.split("\n")[0]}`)
        continue
      }
      for (const { spec, names } of out.imports) {
        if (spec.startsWith(".")) continue
        if (!(spec in PACKAGES)) missing.add(`${spec} (${f.file})`)
        const mod = await pkg(spec)
        for (const name of names) if (!(name in mod)) missing.add(`${spec}: ${name} (${f.file})`)
      }
      // what the compiled component itself calls on Svelte's runtime
      const client = await pkg("svelte/internal/client")
      for (const m of out.body.matchAll(/(?<![\w$.])\$\.(\w+)/g))
        if (!(m[1] in client)) missing.add(`svelte/internal/client: ${m[1]} (${f.file})`)
    }
    vi.unstubAllGlobals()
    expect(failures).toEqual([])
    expect([...missing]).toEqual([])
  }, 120000)
})

describe("the reader's styling system", () => {
  afterEach(() => {
    setStyling("tailwind")
    localStorage.clear()
  })

  it("shows a snippet in the system picked, as one file and as a file with its stylesheet", () => {
    expect(docsCode(SWITCH)).toBe(SWITCH)
    setStyling("modules")
    expect(docsCode('<div class="flex"></div>')).toContain("<div class={styles.row}></div>")
    const made = restyleSvelte(SWITCH, "css", "SwitchExample")
    expect(made.code).toContain('import "./SwitchExample.css"')
    expect(made.sheet?.file).toBe("SwitchExample.css")
  })
})

describe("the source panel on a docs preview", () => {
  let w: ReturnType<typeof world> | undefined
  const kits = (url: string) => {
    const at = String(url).indexOf(KIT_SRC)
    const file = at < 0 ? undefined : String(url).slice(at + KIT_SRC.length)
    const text =
      file === "files.json"
        ? JSON.stringify(kitPaths)
        : file !== undefined && kitPaths.includes(file)
          ? read(file)
          : undefined
    return { ok: text !== undefined, status: text !== undefined ? 200 : 404, text: async () => text ?? "" }
  }
  const settle = async () => {
    for (let i = 0; i < 12; i++) {
      await Promise.resolve()
      await new Promise((r) => setTimeout(r, 0))
      flushSync()
    }
  }
  function open() {
    w = world()
    vi.stubGlobal("fetch", async (url: string) => kits(url))
    const section = document.createElement("section")
    section.id = "switch"
    section.innerHTML = "<h2>Switch</h2><p>A toggle whose track is a dithered canvas.</p><div></div>"
    document.body.append(section)
    const children = createRawSnippet(() => ({ render: () => "<p>the docs demo</p>" }))
    const view = render(DemoCard, {
      target: section.lastElementChild as HTMLElement,
      props: { code: SWITCH, children },
    })
    const card = view.container
    const tabs = () => [...card.querySelectorAll<HTMLElement>('[role="tab"]')]
    const tab = (name: string) => tabs().find((t) => t.textContent!.trim().startsWith(name))!
    const chip = (name: string) =>
      [...card.querySelectorAll<HTMLElement>('[role="group"] button')].find((b) => b.textContent!.trim() === name)!
    const files = () =>
      [...card.querySelectorAll('[role="tablist"][aria-label="Source files"] [role="tab"]')].map((t) => t.textContent)
    const editor = () => card.querySelector("textarea")!
    const type = (text: string) => fireEvent.input(editor(), { target: { value: text } })
    const run = async () => {
      await fireEvent.click(card.querySelector("button.src-run")!)
      for (let i = 0; i < 40 && card.querySelector("button.src-run")!.textContent!.includes("Running"); i++)
        await settle()
      await settle()
    }
    const problems = () => card.querySelector('ol[aria-label="Run problems"]')
    /** Open the Code tab, and wait for the panel (its chunk, the kit's listing) to show its files. */
    const code = async () => {
      w!.show()
      await fireEvent.click(tab("Code"))
      for (let i = 0; i < 200 && files().length < 4; i++) await settle()
    }
    return { card, section, tab, chip, files, editor, type, run, problems, code }
  }
  afterEach(() => {
    cleanup()
    document.querySelectorAll("section").forEach((s) => s.remove())
    document.head.querySelectorAll("style[data-run]").forEach((s) => s.remove())
    setStyling("tailwind")
    localStorage.clear()
    w?.restore()
    w = undefined
    vi.unstubAllGlobals()
  })

  // first of the cards: the stored choice is read once, as a page reads it on its first card
  it("shows a reader who once stored a system the site no longer writes the Tailwind files, and runs them", async () => {
    localStorage.setItem(STORAGE_KEYS.styling, "stylex")
    const { card, files, editor, run, problems, code } = open()
    await code()
    expect(files()).toEqual(["SwitchExample.svelte", "Switch.svelte", "theme.css", "prompt.md"])
    expect(editor().value).toBe(SWITCH_FILE)
    expect(card.querySelector("button.src-run")!.getAttribute("aria-disabled")).not.toBe("true")
    await run()
    expect(problems()).toBeNull()
    expect(card.textContent).toContain("Running your files")
    expect(card.textContent).not.toMatch(/stylex/i)
  }, 120000)

  it("puts the line that adds what a section's demos use under them, in the reader's styling system", async () => {
    w = world()
    setStyling("css")
    const view = render(SourceCards, { props: { mode: "section", code: SWITCH } })
    await settle()
    const line = view.container.querySelector("[data-add-line]")!
    const site = new URL("/", location.origin).href
    expect(line.querySelector("pre")!.textContent).toBe(
      addCommand(["DitherSwitch", "DitherButton"], { styling: "css", site }),
    )
    expect(line.textContent).toContain("Add it to your project")
    // a section with no demo has no line
    cleanup()
    expect(
      render(SourceCards, { props: { mode: "empty", code: SWITCH } }).container.querySelector("[data-add-line]"),
    ).toBeNull()
  })

  it("mounts the demo as the card nears the viewport, and keeps it", async () => {
    const { card } = open()
    flushSync()
    expect(card.textContent).not.toContain("the docs demo")
    expect(card.textContent).toContain("preview")
    w!.show()
    flushSync()
    expect(card.textContent).toContain("the docs demo")
    expect(card.querySelector("[data-demo-card]")).not.toBeNull()
    // the source panel is not there until its tab is opened
    expect(card.querySelector("textarea")).toBeNull()
    expect(card.querySelector(".demo-well")!.className).toContain("p-4 sm:p-10")
    cleanup()
    const bled = render(SourceCards, { props: { mode: "bleed", code: SWITCH } })
    const wells = bled.container.querySelectorAll(".demo-well")
    expect(wells[0].className).toContain("bleed pb-6")
    expect(wells[1].className).not.toContain("bleed")
  })

  it("shows the files, runs an edit in the preview and restores the demo", async () => {
    const { card, tab, files, editor, type, run, problems, code } = open()
    await code()
    expect(files()).toEqual(["SwitchExample.svelte", "Switch.svelte", "theme.css", "prompt.md"])
    expect(editor().value).toBe(SWITCH_FILE)
    expect(editor().getAttribute("aria-label")).toBe("SwitchExample.svelte source")
    // the chips: the three styling systems, and no framework to pick
    const chips = (label: string) =>
      [...card.querySelectorAll(`[role="group"][aria-label="${label}"] button`)].map(
        (b) => `${b.textContent!.trim()}${b.getAttribute("aria-pressed") === "true" ? "*" : ""}`,
      )
    expect(chips("Framework")).toEqual([])
    expect(chips("Styling")).toEqual(["Tailwind*", "CSS", "Modules"])

    await type(SWITCH_FILE.replace(">Bloom on hover</span>", ">Edited in the page</span>"))
    expect(files()[0]).toBe("SwitchExample.svelte, edited")
    await run()
    expect(problems()).toBeNull()
    expect(card.textContent).toContain("Running your files")
    expect(card.textContent).toContain("Edited in the page")
    expect(card.textContent).not.toContain("the docs demo")
    // the run is the page's own kit, on the page's own Svelte: it answers a press
    const toggle = card.querySelector<HTMLElement>('.demo-well [role="switch"]')!
    expect(toggle.getAttribute("aria-checked")).toBe("true")
    await fireEvent.click(toggle)
    expect(toggle.getAttribute("aria-checked")).toBe("false")

    // An edited kit file: the example links to a kit evaluated from source,
    // the edit included.
    await fireEvent.click(tab("Switch.svelte"))
    await settle()
    await type(editor().value.replace('\n  role="switch"\n', '\n  role="switch"\n  data-edited="yes"\n'))
    await run()
    expect(problems()).toBeNull()
    expect(card.querySelector('[data-edited="yes"]')).not.toBeNull()
    expect(card.textContent).toContain("Edited in the page")

    // The prompt names the section and its files.
    await fireEvent.click(tab("prompt.md"))
    const prompt = editor().value
    expect(prompt).toMatch(/^# Switch\n\nA toggle whose track is a dithered canvas\./)
    expect(prompt).toContain("- `dither-kit/svelte/controls/Switch.svelte`")

    // A broken example reports where, and the last good run stays up.
    await fireEvent.click(tab("SwitchExample"))
    await type(SWITCH_FILE.replace("$state(true)", "$state(true"))
    await run()
    const said = problems()!.textContent!.trim()
    const at = /^SwitchExample\.svelte (\d+):\d+ /.exec(said)
    expect(at, said).not.toBeNull()
    expect(card.textContent).toContain("Edited in the page")
    // a click on the problem opens its file at the place
    await fireEvent.click(problems()!.querySelector("button")!)
    await w!.frame(0)
    expect(editor().value.slice(0, editor().selectionStart).split("\n")).toHaveLength(Number(at![1]))

    // What a run throws while it sets up shows in the preview.
    await type(SWITCH_FILE.replace("let bloom", 'throw new Error("no luck")\n  let bloom'))
    await run()
    expect(card.querySelector('.demo-well [role="alert"]')!.textContent!.replace(/\s+/g, " ").trim()).toBe(
      "The run stopped. Error: no luck",
    )

    await fireEvent.click(
      [...card.querySelectorAll("button")].find((b) => b.textContent!.trim() === "Restore the demo")!,
    )
    expect(card.textContent).not.toContain("Running your files")
    expect(card.textContent).toContain("the docs demo")
  }, 120000)

  it("runs the example written as plain CSS and as CSS Modules", async () => {
    const { card, tab, chip, files, editor, run, problems, code } = open()
    await code()
    const sheets = () => [...document.head.querySelectorAll("style[data-run]")].map((s) => s.textContent).join("")

    // plain CSS: the stylesheet is a file beside the example, and styles this preview only
    await fireEvent.click(chip("CSS"))
    await settle()
    expect(files()).toEqual(["SwitchExample.svelte", "SwitchExample.css", "Switch.svelte", "theme.css", "prompt.md"])
    expect(editor().value).toContain('import "./SwitchExample.css"')
    expect(editor().value).toMatch(/<label class="\w+">/)
    const own = /<label class="(\w+)">/.exec(editor().value)![1]
    await run()
    expect(problems()).toBeNull()
    const well = card.querySelector(".demo-well")!
    const scope = [...well.attributes].find((a) => a.name.startsWith("data-run-"))!.name
    expect(sheets()).toContain(`[${scope}] .${own} {`)
    expect(well.querySelector("label")!.className).toBe(own)

    // CSS Modules: the class names the file reads are the sheet's, renamed for the run
    await fireEvent.click(chip("Modules"))
    await settle()
    expect(files()[1]).toBe("SwitchExample.module.css")
    expect(editor().value).toContain('import styles from "./SwitchExample.module.css"')
    await run()
    expect(problems()).toBeNull()
    const named = card.querySelector(".demo-well label")!.className
    expect(named).toMatch(new RegExp(`^${own}_\\w+$`))
    expect(sheets()).toContain(`.${named} {`)
    // an edit to the stylesheet runs too
    await fireEvent.click(tab("SwitchExample.module.css"))
    await fireEvent.input(editor(), { target: { value: editor().value.replace("display: flex", "display: grid") } })
    await run()
    expect(sheets()).toContain("display: grid")

    // an edited theme.css restyles this preview only
    await fireEvent.click(tab("theme.css"))
    await settle()
    await fireEvent.input(editor(), {
      target: { value: ":root {\n  --accent: #ff00aa;\n}\n.dark {\n  --accent: #00ffaa;\n}" },
    })
    await run()
    expect(problems()).toBeNull()
    expect(sheets()).toContain(`[${scope}] {\n  --accent: #ff00aa;\n}`)
    expect(sheets()).toContain(`.dark [${scope}] {\n  --accent: #00ffaa;\n}`)
    await fireEvent.click(card.querySelector('button[aria-label="Revert theme.css"]')!)
    expect(editor().value).toBe(read("engine/theme.css"))
  }, 120000)

  it("moves through the file tabs by keyboard, and reverts an edit", async () => {
    const { card, files, editor, type, code } = open()
    await code()
    const strip = card.querySelector('[role="tablist"][aria-label="Source files"]')!
    const selected = () => strip.querySelector('[aria-selected="true"]')!.textContent
    await fireEvent.keyDown(strip, { key: "ArrowRight" })
    expect(selected()).toBe("Switch.svelte")
    expect(document.activeElement!.textContent).toBe("Switch.svelte")
    await fireEvent.keyDown(strip, { key: "End" })
    expect(selected()).toBe("prompt.md")
    await fireEvent.keyDown(strip, { key: "ArrowRight" })
    expect(selected()).toBe("SwitchExample.svelte")
    expect(strip.querySelectorAll('[tabindex="0"]')).toHaveLength(1)
    await type("edited")
    expect(files()[0]).toBe("SwitchExample.svelte, edited")
    await fireEvent.click(card.querySelector('button[aria-label="Revert SwitchExample.svelte"]')!)
    expect(editor().value).toBe(SWITCH_FILE)
    expect(files()[0]).toBe("SwitchExample.svelte")
    // the editor: Tab indents, Escape hands the next Tab back to the page
    editor().setSelectionRange(0, 0)
    expect(await fireEvent.keyDown(editor(), { key: "Tab" })).toBe(false)
    await fireEvent.keyDown(editor(), { key: "Escape" })
    expect(await fireEvent.keyDown(editor(), { key: "Tab" })).toBe(true)
    // and Shift+Tab, its Shift pressed first (as WebKitGTK names it, too)
    await fireEvent.keyDown(editor(), { key: "Escape" })
    await fireEvent.keyDown(editor(), { key: "Shift", shiftKey: true })
    expect(await fireEvent.keyDown(editor(), { key: "Unidentified", code: "Tab", shiftKey: true })).toBe(true)
  })
})

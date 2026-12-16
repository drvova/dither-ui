// The add command as a reader runs it: the real script, spawned in a scratch
// project against a scratch site (a manifest and its files in a folder, as
// `--from` reads a built site). Each command, the index it writes, the
// settings it keeps, and the guard: a file the reader changed is never
// replaced without `--force`, the run shows the difference and writes
// nothing. The site's own manifest is held by `packages/site/tests/kit-add.spec.ts`.
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { afterAll, describe, expect, it } from "rstack/test"

const SCRIPT = resolve("packages/add/src/dither-add.mjs")
const scratch = mkdtempSync(join(tmpdir(), "dither-add-"))
afterAll(() => rmSync(scratch, { recursive: true, force: true }))

const sha = (text: string) => createHash("sha256").update(text).digest("hex")
const put = (path: string, text: string) => {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}

/** A site with two components that share an engine file. */
const FILES: Record<string, string> = {
  "engine/api.ts": "export const KIT = 1\n",
  "engine/pixel.ts": 'import { clsx } from "clsx"\nexport const px = clsx\n',
  "engine/theme.css": ":root { --ink: #000; }\n",
  "svelte/Button.svelte":
    '<script lang="ts">\n  import { px } from "../engine/pixel"\n</script>\n\n<button>{px}</button>\n',
  "svelte/Card.svelte":
    '<script lang="ts">\n  import "./Card.css"\n  import { px } from "../engine/pixel"\n</script>\n\n<div class="dk-card">{px}</div>\n',
  "svelte/Card.css": ".dk-card { color: red; }\n",
  "tailwind/kit.css": '@import "../engine/theme.css";\n',
  "dither-kit.css": ".dither-kit { color: black; }\n",
}
const PACKAGES: Record<string, string[]> = { "engine/pixel.ts": ["clsx"] }
const SITE = join(scratch, "site")
const manifest = {
  version: "test",
  stylings: {
    tailwind: {
      layer: "svelte",
      base: ["engine/api.ts", "tailwind/kit.css", "engine/theme.css"],
      sheets: ["tailwind/kit.css"],
    },
    css: { layer: "svelte", base: ["engine/api.ts", "dither-kit.css"], sheets: ["dither-kit.css"] },
    modules: { layer: "svelte", base: ["engine/api.ts", "dither-kit.css"], sheets: ["dither-kit.css"] },
  },
  files: Object.fromEntries(
    Object.entries(FILES).map(([path, text]) => [
      path,
      { src: `kit/${path}`, hash: sha(text), imports: [], packages: PACKAGES[path] ?? [] },
    ]),
  ),
  index: {
    svelte: {
      path: "svelte/index.ts",
      statements: [
        { file: "engine/api.ts", text: 'export * from "../engine/api"' },
        { file: "svelte/Button.svelte", text: 'export { default as DitherButton } from "./Button"' },
        { file: "svelte/Card.svelte", text: 'export { default as DitherCard } from "./Card"' },
      ],
    },
  },
  components: {
    DitherButton: { svelte: ["engine/pixel.ts", "svelte/Button.svelte"] },
    DitherCard: { svelte: ["engine/pixel.ts", "svelte/Card.css", "svelte/Card.svelte"] },
  },
}
put(join(SITE, "add/manifest.json"), JSON.stringify(manifest))
for (const [path, text] of Object.entries(FILES)) put(join(SITE, "kit", path), text)

let projects = 0
/** A new project: a package.json and nothing else. */
function project(): string {
  const dir = join(scratch, `project-${++projects}`)
  put(join(dir, "package.json"), JSON.stringify({ name: "app", dependencies: { svelte: "5" } }))
  return dir
}
function run(cwd: string, ...args: string[]) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8" })
  return { status: r.status, out: r.stdout, err: r.stderr }
}
const kit = (cwd: string, path: string) => join(cwd, "src/dither-kit", path)
const text = (path: string) => readFileSync(path, "utf8")

describe("add", () => {
  it("writes the component, every file it needs and an index of just what was added", () => {
    const cwd = project()
    const r = run(cwd, "add", "button", "--from", SITE)
    expect(r.status, r.err).toBe(0)
    for (const f of [
      "engine/api.ts",
      "engine/pixel.ts",
      "svelte/Button.svelte",
      "tailwind/kit.css",
      "engine/theme.css",
    ])
      expect(text(kit(cwd, f)), f).toBe(FILES[f])
    expect(existsSync(kit(cwd, "svelte/Card.svelte"))).toBe(false)
    const index = text(kit(cwd, "svelte/index.ts"))
    expect(index).toContain('export { default as DitherButton } from "./Button"')
    expect(index).toContain('export * from "../engine/api"')
    expect(index).not.toContain("DitherCard")
    // the one alias, the stylesheet and the packages the project lacks
    expect(r.out).toContain("Point @dither-kit at src/dither-kit/svelte")
    expect(r.out).toContain('@import "./src/dither-kit/tailwind/kit.css";')
    expect(r.out).toContain("npm i clsx")
    expect(r.out).toContain('import { DitherButton } from "@dither-kit"')
    // the settings, written once, and the record of what was written
    expect(JSON.parse(text(join(cwd, "dither-kit.json")))).toEqual({
      dir: "src/dither-kit",
      styling: "tailwind",
      from: SITE,
    })
    const lock = JSON.parse(text(kit(cwd, ".dither-add.json")))
    expect(lock.components).toEqual(["DitherButton"])
    expect(lock.files["svelte/Button.svelte"]).toBe(sha(FILES["svelte/Button.svelte"]))
  })

  it("adds to what is there, from the settings it kept, and rewrites the index", () => {
    const cwd = project()
    run(cwd, "add", "DitherButton", "--from", SITE)
    const r = run(cwd, "add", "DitherCard")
    expect(r.status, r.err).toBe(0)
    expect(text(kit(cwd, "svelte/Card.css"))).toBe(FILES["svelte/Card.css"])
    const index = text(kit(cwd, "svelte/index.ts"))
    expect(index).toContain("DitherButton")
    expect(index).toContain("DitherCard")
    expect(JSON.parse(text(kit(cwd, ".dither-add.json"))).components).toEqual(["DitherButton", "DitherCard"])
  })

  it("takes the styling system's files: the stylesheet for css and modules", () => {
    const css = project()
    const r = run(css, "add", "DitherButton", "--styling", "css", "--from", SITE)
    expect(r.status, r.err).toBe(0)
    expect(text(kit(css, "dither-kit.css"))).toBe(FILES["dither-kit.css"])
    expect(existsSync(kit(css, "tailwind/kit.css"))).toBe(false)
    expect(r.out).toContain("Load the kit's stylesheet once and wrap the kit's region in .dither-kit:")
    // one copy, one styling system
    const other = run(css, "add", "DitherButton", "--styling", "tailwind", "--from", SITE)
    expect(other.status).toBe(1)
    expect(other.err).toContain("holds the css kit")
  })

  it("names what it does not know, and what a name could be", () => {
    const cwd = project()
    const r = run(cwd, "add", "Buton", "--from", SITE)
    expect(r.status).toBe(1)
    expect(r.err).toContain("no component Buton")
    expect(run(cwd, "add", "--from", SITE).err).toContain("add needs a component")
    expect(run(cwd, "add", "button", "--styling", "sass", "--from", SITE).err).toContain("--styling takes")
  })
})

describe("the guard", () => {
  it("never replaces a file the reader changed: it shows the difference and writes nothing", () => {
    const cwd = project()
    run(cwd, "add", "DitherButton", "--from", SITE)
    const mine = FILES["engine/pixel.ts"].replace("clsx\n", "clsx // mine\n")
    writeFileSync(kit(cwd, "engine/pixel.ts"), mine)
    const r = run(cwd, "add", "DitherCard")
    expect(r.status).toBe(1)
    expect(r.out).toContain("--- src/dither-kit/engine/pixel.ts (yours)")
    expect(r.out).toContain("-export const px = clsx // mine")
    expect(r.out).toContain("+export const px = clsx")
    expect(r.out).toContain("Nothing was written")
    expect(text(kit(cwd, "engine/pixel.ts"))).toBe(mine)
    expect(existsSync(kit(cwd, "svelte/Card.svelte"))).toBe(false)
    expect(text(kit(cwd, "svelte/index.ts"))).not.toContain("DitherCard")
    // --force replaces it
    const forced = run(cwd, "add", "DitherCard", "--force")
    expect(forced.status, forced.err).toBe(0)
    expect(text(kit(cwd, "engine/pixel.ts"))).toBe(FILES["engine/pixel.ts"])
    expect(existsSync(kit(cwd, "svelte/Card.svelte"))).toBe(true)
  })

  it("updates a file the reader left as it was written", () => {
    const cwd = project()
    run(cwd, "add", "DitherButton", "--from", SITE)
    // the site's copy moves on; the reader's is as written: the next add updates it
    const lock = JSON.parse(text(kit(cwd, ".dither-add.json")))
    const old = "export const KIT = 0\n"
    writeFileSync(kit(cwd, "engine/api.ts"), old)
    lock.files["engine/api.ts"] = sha(old)
    writeFileSync(kit(cwd, ".dither-add.json"), JSON.stringify(lock))
    const r = run(cwd, "add", "DitherButton")
    expect(r.status, r.err).toBe(0)
    expect(r.out).toContain("1 updated")
    expect(text(kit(cwd, "engine/api.ts"))).toBe(FILES["engine/api.ts"])
  })

  it("refuses a file that does not match the manifest", () => {
    const cwd = project()
    const site = join(scratch, "torn")
    put(join(site, "add/manifest.json"), JSON.stringify(manifest))
    for (const [path, body] of Object.entries(FILES))
      put(join(site, "kit", path), path === "engine/pixel.ts" ? "torn" : body)
    const r = run(cwd, "add", "DitherButton", "--from", site)
    expect(r.status).toBe(1)
    expect(r.err).toContain("does not match the manifest")
    expect(existsSync(kit(cwd, "svelte/Button.svelte"))).toBe(false)
  })
})

describe("--dry-run", () => {
  it("says what each file would do and writes nothing", () => {
    const cwd = project()
    run(cwd, "add", "DitherButton", "--from", SITE)
    writeFileSync(kit(cwd, "engine/pixel.ts"), "mine\n")
    const r = run(cwd, "add", "DitherCard", "--dry-run")
    expect(r.status, r.err).toBe(0)
    expect(r.out).toContain("Dry run: nothing is written.")
    expect(r.out).toMatch(/add {5}src\/dither-kit\/svelte\/Card\.svelte/)
    expect(r.out).toMatch(/same {4}src\/dither-kit\/svelte\/Button\.svelte/)
    expect(r.out).toMatch(/update {2}src\/dither-kit\/svelte\/index\.ts/)
    expect(r.out).toMatch(/keep {4}src\/dither-kit\/engine\/pixel\.ts/)
    expect(r.out).toContain("would stop the run")
    expect(existsSync(kit(cwd, "svelte/Card.svelte"))).toBe(false)
    expect(text(kit(cwd, "engine/pixel.ts"))).toBe("mine\n")
    // nothing at all on a first run
    const fresh = project()
    expect(run(fresh, "add", "DitherButton", "--dry-run", "--from", SITE).status).toBe(0)
    expect(existsSync(join(fresh, "src"))).toBe(false)
    expect(existsSync(join(fresh, "dither-kit.json"))).toBe(false)
  })
})

describe("diff and list", () => {
  it("diff shows what differs between the copy and the site", () => {
    const cwd = project()
    run(cwd, "add", "DitherButton", "--from", SITE)
    expect(run(cwd, "diff", "DitherButton").out).toContain("is the site's")
    writeFileSync(
      kit(cwd, "svelte/Button.svelte"),
      FILES["svelte/Button.svelte"].replace("{px}</button>", "{px + 1}</button>"),
    )
    const r = run(cwd, "diff")
    expect(r.status).toBe(1)
    expect(r.out).toContain("@@ -2,4 +2,4 @@")
    expect(r.out).toContain("-<button>{px + 1}</button>")
    expect(r.out).toContain("+<button>{px}</button>")
    expect(r.out).toContain("1 of the files differ")
  })

  it("list names every component of the styling system, the added ones marked", () => {
    const cwd = project()
    run(cwd, "add", "DitherCard", "--from", SITE)
    const r = run(cwd, "list")
    expect(r.out.split("\n").slice(0, 2)).toEqual(["DitherButton", "DitherCard (added)"])
    expect(run(cwd, "list", "--styling", "css", "--dir", "elsewhere").out.split("\n")[0]).toBe("DitherButton")
  })
})

// The Studio's component registry, held to the Svelte kit: every prop a row
// binds (its `PropSpec` keys, after its `mapProps`, a field's label left to
// its DitherField) is a prop its component really takes, by the type
// checker (`docs-api.ts`); every value a setting hands its prop as it
// stands (its default, an edit, each option of a select) is one the prop's
// type takes, so a kind or an option the kit's type has left fails here;
// and the component the Studio exports for a frame of each row passes
// `svelte-check` against the kit as a reader's project would.
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { FACTS } from "#dither-facts"
import { createArtboard } from "@/entities/artboard"
import { createComponent } from "@/entities/widget/model/factory"
import {
  boundProps,
  COMPONENT_REGISTRY,
  type ComponentEntry,
  defaultComponentProps,
  demoToast,
} from "@/entities/widget/model/registry"
import { frameCode } from "@/entities/artboard/code"
import { readKit, secondValue, SITE } from "./docs-api"

const { props: kit, accepts } = readKit()

describe("the component registry", () => {
  it("names a component of the kit in every row", () => {
    expect(COMPONENT_REGISTRY.filter((e) => !kit.has(e.is)).map((e) => e.is)).toEqual([])
  })

  it("binds only props its component takes", () => {
    // what its row hands the component once mapped, which the code export writes
    const wrong = COMPONENT_REGISTRY.flatMap((e) =>
      Object.keys(boundProps(e.is, defaultComponentProps(e)))
        .filter((key) => !kit.get(e.is)?.has(key))
        .map((key) => `${e.is}.${key}`),
    )
    expect(wrong).toEqual([])
  })

  it("gives each prop it binds as it stands only values the prop's type takes", () => {
    const wrong = COMPONENT_REGISTRY.flatMap((e) => {
      const def = defaultComponentProps(e)
      return e.props.flatMap((spec) => {
        const values = spec.kind === "select" ? spec.options : [spec.def, secondValue(e, spec)]
        return values
          .filter((v) => {
            // a value the mapping reshapes is the mapping's to fit, held by the export's type check below
            const bound = boundProps(e.is, { ...def, [spec.key]: v })
            return JSON.stringify(bound[spec.key]) === JSON.stringify(v) && accepts(e.is, spec.key, v) === false
          })
          .map((v) => `${e.is}.${spec.key} (${spec.kind}) = ${JSON.stringify(v)}`)
      })
    })
    expect(wrong).toEqual([])
  })

  it("lets every setting it leaves unbound reach the component through its mapping, or its demo", () => {
    // a list the mapping reads into the prop it makes (a bracket's teams
    // into `rounds`), the toaster's `toast()` call
    const lost = COMPONENT_REGISTRY.flatMap((e) => {
      const def = defaultComponentProps(e)
      const bound = boundProps(e.is, def)
      return e.props
        .filter((spec) => !(spec.key in bound) && !(e.field && spec.key === "label"))
        .filter((spec) => {
          const changed = { ...def, [spec.key]: secondValue(e, spec) }
          const reads = (f: (p: Record<string, unknown>) => unknown) =>
            JSON.stringify(f(changed)) !== JSON.stringify(f(def))
          return !reads((p) => boundProps(e.is, p)) && !(e.demo === "toaster" && reads(demoToast))
        })
        .map((spec) => `${e.is}.${spec.key}`)
    })
    expect(lost).toEqual([])
  })

  it("counts the kit the build counts", () => {
    // the build counts the index's `Dither*` exports; the checker, the
    // components among them
    expect([...kit.keys()].filter((n) => n.startsWith("Dither")).length).toBe(FACTS.components)
  })
})

/** The file the Studio exports for a frame of the row's component, with
 * every setting at its default or every one edited. */
function exported(entry: ComponentEntry, edit: boolean): string {
  const a = createArtboard("button")
  a.name = entry.label
  const widget = createComponent(entry)
  if (edit) for (const spec of entry.props) widget.props[spec.key] = secondValue(entry, spec)
  a.widget = widget
  return frameCode(a, "tailwind").code
}

/** Each file's errors by `svelte-check`, under the repository's own
 * compiler options, with `@dither-kit` the kit's Svelte layer, as a reader
 * aliases it: in a folder of their own (`svelte-check` passes over one
 * under `node_modules`), the workspace's packages beside them. */
function typeErrors(files: Map<string, string>): string[] {
  const dir = mkdtempSync(join(tmpdir(), "registry-frames-"))
  symlinkSync(join(SITE, "../../node_modules"), join(dir, "node_modules"))
  for (const [name, code] of files) writeFileSync(join(dir, name), code)
  const kit = join(SITE, "../dither-kit/src/svelte/index.ts")
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify({
      extends: join(SITE, "../../tsconfig.json"),
      compilerOptions: { paths: { "@dither-kit": [kit] }, noEmit: true },
      include: ["*.svelte"],
      files: [],
    }),
  )
  let out = ""
  try {
    out = execFileSync(
      join(SITE, "../../node_modules/.bin/svelte-check"),
      ["--workspace", dir, "--tsconfig", join(dir, "tsconfig.json"), "--output", "machine", "--threshold", "error"],
      { encoding: "utf8", cwd: dir },
    )
  } catch (e) {
    out = (e as { stdout: string }).stdout
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  return out
    .split("\n")
    .map((l) => /^\d+ ERROR "([^"]+)" (.*)$/.exec(l))
    .filter((m) => m !== null && files.has(m[1]))
    .map((m) => `${m![1]} ${m![2]}`)
}

describe("the code a frame of each row exports", () => {
  it("type-checks against the kit, as it comes and edited", () => {
    const files = new Map<string, string>()
    for (const entry of COMPONENT_REGISTRY)
      for (const edit of [false, true]) files.set(`${entry.is}${edit ? "Edited" : ""}.svelte`, exported(entry, edit))
    expect(typeErrors(files)).toEqual([])
  }, 300_000)
})

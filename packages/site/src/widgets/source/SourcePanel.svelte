<!--
  A docs preview's source as files (after Kobra's source panel): the example
  as a complete file, the stylesheet it imports, the kit's own source for
  what it imports, the kit's tokens and a prompt for a coding agent — each
  one a tab, editable, with Revert, Copy, Download (all of them, zipped) and
  Run, which compiles the edits in the page and hands the result to the
  preview. The kit files are the kit package's own, served by the build under
  `KIT_SRC`.
-->
<script lang="ts">
  import { onMount } from "svelte"
  import { SvelteMap } from "svelte/reactivity"
  import { copyText } from "@dither-ui/kit"
  import { download, zip } from "@/shared/lib/files"
  import { modKey } from "@/shared/lib/keys"
  import { KIT_SRC } from "@/shared/lib/kit-sources"
  import { assetPath } from "@/shared/lib/routes"
  import { play } from "@/shared/lib/sound"
  import Editor from "./Editor.svelte"
  import type { Problem } from "./model/compile"
  import {
    exampleName,
    KIT_ENTRY,
    KIT_FOLDER,
    kitFilesOf,
    loadKitIndex,
    promptFor,
    type SourceFile,
  } from "./model/files"
  import { asSvelte, snippetKind } from "./model/snippet"
  import type { EditorApi, SourcePanelProps } from "./props"
  import "./SourcePanel.css"

  let { code, translate, styling, context, onRun }: SourcePanelProps = $props()

  interface KitMeta {
    files: string[]
    index: Map<string, { file: string; name: string }>
  }

  const ICONS = {
    revert: "M6 3 3 6l3 3M3.5 6h6.25a3.25 3.25 0 0 1 0 6.5H7",
    copy: "M5.5 5.5h7v7h-7zM10.5 5.5v-2h-7v7h2",
    download: "M8 2.5v7.5M4.75 7 8 10.25 11.25 7M3 13h10",
  }

  // ---- the kit's served sources ------------------------------------------------

  const texts = new Map<string, Promise<string>>()
  function fetchText(src: string): Promise<string> {
    let hit = texts.get(src)
    if (!hit) {
      hit = fetch(assetPath(src)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${r.status} ${src}`))))
      hit.catch(() => texts.delete(src))
      texts.set(src, hit)
    }
    return hit
  }

  // The kit's file list and index: what a fragment imports, and the files
  // behind it.
  let kit = $state<KitMeta>()
  let failed = $state("")
  let loading: Promise<KitMeta> | undefined
  function loadKit(): Promise<KitMeta> {
    loading ??= (async () => {
      const [list, entry] = await Promise.all([fetchText(`${KIT_SRC}files.json`), fetchText(`${KIT_SRC}${KIT_ENTRY}`)])
      const files = JSON.parse(list) as string[]
      // the entry, and the files it re-exports whole (the engine's API)
      const index = await loadKitIndex(
        (file) => (file === KIT_ENTRY ? Promise.resolve(entry) : fetchText(`${KIT_SRC}${file}`)),
        files,
        KIT_ENTRY,
      )
      const meta = { files, index }
      kit = meta
      return meta
    })()
    loading.catch(() => (loading = undefined))
    return loading
  }

  // ---- the files ---------------------------------------------------------------

  const kind = $derived(snippetKind(code))
  const files = $derived.by<SourceFile[]>(() => {
    const markup = kind === "file" || kind === "fragment"
    const names = kit && new Set(kit.index.keys())
    const name = exampleName(context.section, context.n, kind)
    const made = !markup
      ? translate(code)
      : names
        ? translate(asSvelte(code, names), name.replace(/\.\w+$/, ""))
        : undefined
    const text = made?.code
    const example: SourceFile = {
      path: name,
      name,
      lang: markup ? "svelte" : (kind as SourceFile["lang"]),
      role: "example",
      text,
    }
    // the stylesheet the example imports (CSS, CSS Modules) is a file beside it
    const styles: SourceFile[] = made?.sheet
      ? [{ path: made.sheet.file, name: made.sheet.file, lang: "css", role: "styles", text: made.sheet.text }]
      : []
    const used: SourceFile[] =
      kit && text
        ? kitFilesOf(text, kit.index, kit.files).map((f) => ({
            path: `${KIT_FOLDER}/${f}`,
            name: f.split("/").pop()!,
            lang: f.endsWith(".svelte") ? "svelte" : "ts",
            role: "kit",
            src: `${KIT_SRC}${f}`,
          }))
        : []
    const tokens: SourceFile = {
      path: `${KIT_FOLDER}/engine/theme.css`,
      name: "theme.css",
      lang: "css",
      role: "tokens",
      src: `${KIT_SRC}engine/theme.css`,
    }
    const prompt: SourceFile = { path: "prompt.md", name: "prompt.md", lang: "md", role: "prompt" }
    const all = [example, ...styles, ...used, tokens, prompt]
    prompt.text = promptFor({ ...context, styling }, all)
    return all
  })

  // Originals (generated, or fetched once) and the reader's edits, kept per
  // file — the example's (and its stylesheet's) per styling
  // system, since each is a different file.
  const originals = new SvelteMap<string, string>()
  const edits = new SvelteMap<string, string>()
  const keyOf = (f: SourceFile) => (f.role === "example" || f.role === "styles" ? `${f.role}:${styling}` : (f.src ?? f.path))
  const originalOf = (f: SourceFile) => f.text ?? (f.src ? originals.get(f.src) : undefined)
  const textOf = (f: SourceFile) => edits.get(keyOf(f)) ?? originalOf(f) ?? ""
  const dirty = (f: SourceFile) => edits.has(keyOf(f)) && edits.get(keyOf(f)) !== originalOf(f)

  const loadErrors = new SvelteMap<string, string>()
  function fetchOriginal(f: SourceFile): Promise<unknown> {
    if (!f.src || originals.has(f.src)) return Promise.resolve()
    loadErrors.delete(f.src)
    return fetchText(f.src).then(
      (t) => originals.set(f.src!, t),
      (e: Error) => loadErrors.set(f.src!, e.message),
    )
  }
  $effect(() => {
    for (const f of files) fetchOriginal(f)
  })

  let activeKey = $state("")
  const active = $derived(files.find((f) => f.path === activeKey) ?? files[0])
  const ready = $derived(originalOf(active) !== undefined)
  const loadError = $derived(active.src ? loadErrors.get(active.src) : undefined)

  // ---- the toolbar ---------------------------------------------------------------

  let status = $state("")
  let statusTimer = 0
  function say(text: string) {
    status = text
    clearTimeout(statusTimer)
    statusTimer = window.setTimeout(() => (status = ""), 2600)
  }

  let tabs: HTMLDivElement | undefined = $state()
  // More files scrolled out past the strip's right edge: the strip fades there,
  // so a narrow screen shows that the row goes on.
  let more = $state(false)
  const measure = () => {
    const el = tabs
    more = !!el && el.scrollLeft + el.clientWidth < el.scrollWidth - 1
  }
  onMount(() => {
    loadKit().catch((e: Error) => (failed = `Couldn't load the kit's file list (${e.message}).`))
    measure()
    let resized: ResizeObserver | undefined
    if (typeof ResizeObserver !== "undefined" && tabs) {
      resized = new ResizeObserver(measure)
      resized.observe(tabs)
    }
    return () => {
      resized?.disconnect()
      clearTimeout(statusTimer)
    }
  })
  let counted = -1
  $effect(() => {
    const n = files.length
    if (counted >= 0 && n !== counted) requestAnimationFrame(measure)
    counted = n
  })

  function pick(f: SourceFile, focus = false) {
    if (f.path !== active.path) play("tap")
    activeKey = f.path
    if (focus)
      [...(tabs?.querySelectorAll<HTMLElement>("[role=tab]") ?? [])].find((el) => el.dataset.path === f.path)?.focus()
  }
  function roam(e: KeyboardEvent) {
    const i = files.indexOf(active)
    const n = files.length
    const to =
      e.key === "ArrowRight"
        ? (i + 1) % n
        : e.key === "ArrowLeft"
          ? (i - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1
    if (to < 0) return
    e.preventDefault()
    pick(files[to], true)
  }

  function revert() {
    if (!dirty(active)) return
    play("tap")
    edits.delete(keyOf(active))
    say(`Reverted ${active.name}`)
  }

  async function copy() {
    const ok = await copyText(textOf(active))
    if (ok) play("copy")
    say(ok ? `Copied ${active.name}` : "Copy was blocked by the browser")
  }

  const archive = $derived(`dither-${context.section || "docs"}${context.n > 1 ? `-${context.n}` : ""}.zip`)
  async function downloadAll() {
    play("tap")
    await Promise.all(files.map(fetchOriginal))
    const missing = files.filter((f) => originalOf(f) === undefined)
    if (missing.length) return say(`Couldn't load ${missing.map((f) => f.name).join(", ")}`)
    const bytes = zip(files.map((f) => ({ path: f.path, text: textOf(f) })))
    download(new Blob([bytes as BlobPart], { type: "application/zip" }), archive)
    say(`Downloaded ${archive}`)
  }

  // Run: the example, in any styling system (its stylesheet scoped to the
  // preview or read as a module), on Svelte's own compiler.
  const runnable = $derived(
    kind !== "file" && kind !== "fragment" ? "Nothing to render: this example isn't a component." : "",
  )
  let problems = $state<Problem[]>([])
  let running = $state(false)
  let editor: EditorApi | undefined

  async function runNow() {
    if (running) return
    if (runnable) return say(runnable)
    play("tap")
    running = true
    problems = []
    const example = files[0]
    try {
      const [{ run }, meta] = await Promise.all([import("./model/run"), loadKit()])
      const edited = (role: SourceFile["role"]) => files.filter((f) => f.role === role && dirty(f))
      const tokens = edited("tokens")[0]
      const sheet = files.find((f) => f.role === "styles")
      const result = await run({
        scope: `${context.section}:${context.n}`,
        example: { path: example.path, text: textOf(example) },
        sheet: sheet && { file: sheet.path, text: textOf(sheet) },
        kit: edited("kit").map((f) => ({ file: f.src!.slice(KIT_SRC.length), text: textOf(f) })),
        tokens: tokens ? textOf(tokens) : undefined,
        index: meta.index,
        files: meta.files,
        source: (f) => fetchText(`${KIT_SRC}${f}`),
      })
      onRun?.(result)
      say(`Ran ${example.name} in the preview`)
    } catch (e) {
      const err = e as Error & { problems?: Problem[] }
      problems = err.problems?.length ? err.problems : [{ file: example.path, message: err.message }]
      say(`Run stopped: ${problems.length} problem${problems.length > 1 ? "s" : ""}`)
    } finally {
      running = false
    }
  }

  /** Open the file a problem names, at its line. */
  function reveal(p: Problem) {
    const name = p.file.split("/").pop()
    const f = files.find((x) => x.path === p.file || x.name === name)
    if (!f) return
    pick(f)
    if (p.line) requestAnimationFrame(() => editor?.reveal(p.line!, p.column))
  }

  const id = $props.id()
  const uid = `src-${id}`
</script>

<div class="source-panel-scope src flat-shell"
  ><div class="src-bar"
    ><!-- svelte-ignore a11y_interactive_supports_focus --><div
      bind:this={tabs}
      class={["src-tabs", more && "more"]}
      role="tablist"
      aria-label="Source files"
      onkeydown={roam}
      onscroll={measure}
    >
      {#each files as f (f.path)}<button
          id="{uid}-{f.path}"
          type="button"
          role="tab"
          class="src-tab"
          data-path={f.path}
          aria-selected={f === active}
          aria-controls="{uid}-panel"
          tabindex={f === active ? 0 : -1}
          title={f.path}
          onclick={() => pick(f)}
          >{f.name}{#if dirty(f)}<span class="src-dot" aria-hidden="true"></span><span class="sr-only"
              >, edited</span
            >{/if}</button
        >{/each}
    </div><div class="src-tools"
      ><button
        type="button"
        class="src-key"
        aria-disabled={!dirty(active)}
        aria-label="Revert {active.name}"
        title="Revert {active.name}"
        onclick={revert}
        ><svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS.revert} /></svg></button
      ><button type="button" class="src-key" aria-label="Copy {active.name}" title="Copy {active.name}" onclick={copy}
        ><svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS.copy} /></svg></button
      ><button
        type="button"
        class="src-key"
        aria-label="Download all {files.length} files as {archive}"
        title="Download all {files.length} files (.zip)"
        onclick={downloadAll}
        ><svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS.download} /></svg></button
      ><button
        type="button"
        class="src-run"
        aria-disabled={!!runnable || running}
        aria-describedby={runnable ? `${uid}-why` : undefined}
        aria-keyshortcuts="Control+Enter Meta+Enter"
        title={runnable || `Run the files in the preview (${modKey("↵")})`}
        onclick={runNow}
        ><svg viewBox="0 0 16 16" aria-hidden="true"
          ><path d="M5 3.5v9l7.5-4.5z" fill="currentColor" stroke="none" /></svg
        >{running ? "Running" : "Run"}</button
      >{#if runnable}<span id="{uid}-why" class="sr-only">{runnable}</span>{/if}</div
    ></div
  ><div id="{uid}-panel" role="tabpanel" aria-labelledby="{uid}-{active.path}"
    >{#if failed}<p class="src-note">{failed}</p>{/if}{#if loadError}<p class="src-note">
        Couldn't load {active.name} ({loadError}).
        <button type="button" class="src-link" onclick={() => fetchOriginal(active)}>Try again</button>
      </p>{:else if !ready}<p class="src-note">Loading {active.name}…</p>{:else}<Editor
        ref={(api) => (editor = api)}
        modelValue={textOf(active)}
        onUpdateModelValue={(t) => edits.set(keyOf(active), t)}
        label="{active.name} source"
        describedby="{uid}-hint"
        onRun={runNow}
      />{/if}</div
  >{#if problems.length}<ol class="src-problems" role="alert" aria-label="Run problems">
      {#each problems as p, i (i)}<li>
          <button type="button" class="src-problem" onclick={() => reveal(p)}
            ><span class="src-where">{p.file.split("/").pop()}{p.line ? ` ${p.line}:${p.column ?? 1}` : ""}</span>
            {p.message}</button
          >
        </li>{/each}
    </ol>{/if}<div class="src-foot"
    ><span id="{uid}-hint">{modKey("↵")} runs, Tab indents, Esc then Tab leaves the editor</span><span
      class="src-status"
      aria-live="polite">{status}</span
    ></div
  ></div
>

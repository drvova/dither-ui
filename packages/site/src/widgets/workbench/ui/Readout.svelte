<!--
  The readout under the stage: what the tool in hand reads, in words, with
  its controls: the inspected box (box model, copy CSS / selector), type
  with its contrast grade, colour samples in every format, the a11y reading
  and the stage's audit, guides and the layout grid (placeable by keyboard),
  the pens, the selection (and the annotations as an SVG file), the comment
  threads, and a capture's result.
-->
<script lang="ts" module>
  const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
</script>

<script lang="ts">
  import { untrack } from "svelte"
  import { copyText } from "@dither-ui/kit"
  import { download } from "@/shared/lib/files"
  import { COLOR_FORMATS, formatColor, grade } from "@/shared/lib/inspect/color"
  import { cssOf, selectorOf } from "@/shared/lib/inspect/measure"
  import { copyImage, MAX_SECONDS, videoTypes } from "@/widgets/workbench/model/capture"
  import { GIF } from "@/widgets/workbench/model/recorder"
  import { SWATCHES, swatch } from "@/widgets/workbench/model/settings"
  import { ANNOTATIONS, serializeSvg } from "@/widgets/workbench/model/svg"
  import { ICONS, toolById } from "@/widgets/workbench/model/tools"
  import { uid } from "@/widgets/workbench/model/workspace"
  import { play } from "@/shared/lib/sound"
  import { useBench } from "../context"
  import Icon from "./Icon.svelte"
  import "./Readout.css"

  const b = useBench()
  const tool = $derived(b.tool() ? toolById(b.tool()!) : null)
  async function copy(text: string, what: string) {
    const ok = await copyText(text)
    if (ok) play("copy")
    b.say(ok ? `Copied ${what}` : "Copy failed")
  }

  // --- inspect ---------------------------------------------------------------
  const target = () => b.pinned() ?? b.hovered()
  const r = $derived(((b.tool() === "inspect" || b.tool() === "xray") && b.reading()) || null)
  const content = $derived.by(() => {
    const x = b.reading()
    if (!x) return null
    return {
      w: x.box.w - x.edge[1] - x.edge[3] - x.pad[1] - x.pad[3],
      h: x.box.h - x.edge[0] - x.edge[2] - x.pad[0] - x.pad[2],
    }
  })
  const fields = $derived.by(() => {
    const x = b.reading()
    if (!x) return []
    return [
      ["at", `${x.box.x}, ${x.box.y}`],
      ["size", `${x.box.w}×${x.box.h}`],
      ["display", x.display],
      ["font", x.font],
      ["color", x.color],
      ["bg", x.background],
      ["radius", x.radius],
      ["padding", x.padding],
      ["margin", x.margin],
    ]
  })

  // --- type ------------------------------------------------------------------
  const t = $derived((b.tool() === "type" && b.typeReading()) || null)
  const tGrade = $derived.by(() => {
    const x = b.typeReading()
    return x?.ratio ? grade(x.ratio, x.large) : null
  })

  // --- colour ----------------------------------------------------------------
  const hasDropper = typeof window !== "undefined" && "EyeDropper" in window

  // --- guides ----------------------------------------------------------------
  let guideAt = $state(0)
  function addGuide() {
    const axis = b.guideAxis()
    const at = Math.max(0, Math.round(guideAt))
    b.change((w) => w.guides.push({ id: uid("g"), axis, at }))
    b.say(`${axis === "x" ? "Vertical" : "Horizontal"} guide at ${at}`)
  }
  function removeGuide(id: string) {
    b.change((w) => (w.guides = w.guides.filter((g) => g.id !== id)))
  }
  function setGrid(key: "columns" | "gutter" | "margin" | "rows" | "rowGutter" | "pixel", value: number) {
    if (!Number.isFinite(value)) return
    b.change(
      (w) => (w.grid[key] = Math.max(key === "gutter" || key === "rowGutter" || key === "margin" ? 0 : 1, value)),
    )
  }
  function showGrid(key: "columns" | "rows" | "pixel", on: boolean) {
    b.change((w) => (w.grid.show[key] = on))
  }
  const grid = $derived(b.ws().grid)

  // --- comments --------------------------------------------------------------
  let search = $state("")
  const threads = $derived.by(() => {
    const q = search.trim().toLowerCase()
    return [...b.ws().threads]
      .sort((p, q2) => p.n - q2.n)
      .filter(
        (th) =>
          !q || th.anchor.label.toLowerCase().includes(q) || th.messages.some((m) => m.text.toLowerCase().includes(q)),
      )
  })

  // --- capture ---------------------------------------------------------------
  /** WebM / MP4 as the browser records them, and a GIF dithered by the kit. */
  const types = [...videoTypes(), { mime: GIF, ext: "gif", label: "GIF" }]
  let elapsed = $state(0)
  const kind = $derived(b.capture()?.kind)
  $effect(() => {
    if (kind !== "recording") return
    const tick = window.setInterval(() => {
      const c = untrack(b.capture)
      elapsed = c?.kind === "recording" ? c.rec.elapsed() : 0
    }, 250)
    return () => clearInterval(tick)
  })
  const shot = $derived.by(() => {
    const c = b.capture()
    return c?.kind === "shot" ? c : null
  })
  const video = $derived.by(() => {
    const c = b.capture()
    return c?.kind === "video" ? c : null
  })
  function trim(which: "start" | "end", value: number) {
    const c = b.capture()
    if (c?.kind !== "video") return
    b.setCapture(
      which === "start" ? { ...c, start: Math.min(value, c.end - 0.1) } : { ...c, end: Math.max(value, c.start + 0.1) },
    )
  }
  function saveShot() {
    const c = b.capture()
    if (c?.kind === "shot") download(c.blob, `${b.o.key.replace(/[^\w-]+/g, "-")}.png`)
  }
  /** The annotations as the SVG layer draws them, a file of their own. */
  const annotated = $derived.by(() => {
    const w = b.ws()
    return w.arrows.length + w.strokes.length + w.notes.length + w.threads.length > 0
  })
  function copySvg() {
    const g = b.o.host.querySelector<SVGGElement>(`.${ANNOTATIONS}`)
    if (g) void copy(serializeSvg(g, b.size().w, b.size().h), "the annotations as SVG")
  }
  async function copyShot() {
    const c = b.capture()
    if (c?.kind !== "shot") return
    const ok = await copyImage(c.blob)
    if (ok) play("copy")
    b.say(ok ? "Copied the image" : "This browser cannot copy images. Download it instead.")
  }
</script>

{#snippet svgKey()}<button type="button" class="act" disabled={!annotated} onclick={copySvg}
    ><Icon d={ICONS.copy} size={12} /> Copy annotations as SVG</button
  >{/snippet}

{#snippet swatches(on: (s: (typeof SWATCHES)[number]) => boolean, pick: (s: (typeof SWATCHES)[number]) => void)}{#each SWATCHES as s (s)}<button
      type="button"
      role="radio"
      class="chipsw"
      aria-checked={on(s)}
      aria-label={s}
      style:background={swatch(s)}
      onclick={() => pick(s)}
    ></button>{/each}{/snippet}

{#snippet formats()}<div class="seg" role="group" aria-label="Colour format"
    >{#each COLOR_FORMATS as f (f)}<button
        type="button"
        aria-pressed={b.settings.format === f}
        onclick={() => (b.settings.format = f)}>{f}</button
      >{/each}</div
  >{/snippet}

<section class="wb-readout readout-scope" aria-label={`Workbench: ${tool?.label ?? "no tool"}`}
  ><header class="top"
    ><span class="micro name">{tool?.label ?? "No tool"}</span><span class="hint"
      >{tool?.hint ??
        "Pick a tool in the tray: I inspects, X shows structure, M comments, K copies it all for an agent."}</span
    ></header
  ><!-- Inspect / X-ray -->{#if r}<div class="body"
      ><div class="row"
        ><span class="label">{b.pinned() ? "pinned" : "pointing"}</span><strong>{r.label}</strong><span
          class="spacer"
        ></span><button type="button" class="act" onclick={() => target() && copy(cssOf(target()!), "the CSS")}
          >Copy CSS</button
        ><button
          type="button"
          class="act"
          onclick={() => target() && copy(selectorOf(target()!, b.o.content), "the selector")}>Copy selector</button
        ></div
      ><div class="split"
        ><dl class="fields"
          >{#each fields as [k, v] (k)}<div
              ><dt class="micro">{k}</dt><dd
                >{#if k === "color" || k === "bg"}<i class="sw" style:background={v}></i>{/if}{v}</dd
              ></div
            >{/each}{#if r.gaps.length}<div
              ><dt class="micro">gaps</dt><dd>{r.gaps.map((g) => Math.min(g.w, g.h)).join(", ")}</dd></div
            >{/if}</dl
        ><div class="model" aria-label="Box model"
          ><div class="m"
            ><span class="micro tag">margin</span> <span class="v t">{r.outer[0]}</span><span class="v r"
              >{r.outer[1]}</span
            ><span class="v b">{r.outer[2]}</span><span class="v l">{r.outer[3]}</span><div class="e"
              ><span class="micro tag">border</span> <span class="v t">{r.edge[0]}</span><span class="v r"
                >{r.edge[1]}</span
              ><span class="v b">{r.edge[2]}</span><span class="v l">{r.edge[3]}</span><div class="p"
                ><span class="micro tag">padding</span> <span class="v t">{r.pad[0]}</span><span class="v r"
                  >{r.pad[1]}</span
                ><span class="v b">{r.pad[2]}</span><span class="v l">{r.pad[3]}</span><div class="c"
                  >{content?.w}×{content?.h}</div
                ></div
              ></div
            ></div
          ></div
        ></div
      >{#if b.altMeasure()}{@const m = b.altMeasure()!}<p class="row"
          ><span class="label">alt</span> {m.fromLabel} to {m.toLabel}:{" "}{m.segments
            .filter((s) => !s.dashed)
            .map((s) => s.value)
            .join(", ") || "touching"}{" "}<span class="dim">Alt+S keeps it</span></p
        >{/if}</div
    >{/if}<!-- X-ray summary -->{#if b.tool() === "xray"}<p class="row dim"
      >{b.xray().length} elements, {b.xray().filter((x) => x.layout).length} flex or grid (dashed), depth{" "}{Math.max(
        0,
        ...b.xray().map((x) => x.depth),
      ) + 1}</p
    >{/if}<!-- Typography -->{#if t}<div class="body"
      ><div class="row"><span class="label">{b.pinned() ? "pinned" : "pointing"}</span><strong>{t.label}</strong></div
      ><dl class="fields"
        ><div><dt class="micro">family</dt><dd>{t.rendered} <span class="dim">of {t.family}</span></dd></div><div
          ><dt class="micro">size</dt><dd>{t.size} / {t.lineHeight}</dd></div
        ><div><dt class="micro">weight</dt><dd>{t.weight}</dd></div><div
          ><dt class="micro">tracking</dt><dd>{t.letterSpacing}</dd></div
        >{#if t.transform !== "none"}<div><dt class="micro">case</dt><dd>{t.transform}</dd></div>{/if}<div
          ><dt class="micro">lines</dt><dd>{t.lines.length}, about {t.measure} ch each</dd></div
        ><div
          ><dt class="micro">ink</dt><dd
            ><i class="sw" style:background={t.color ? formatColor(t.color, "hex") : "transparent"}></i>{t.color
              ? formatColor(t.color, "hex")
              : "none"}</dd
          ></div
        ><div
          ><dt class="micro">ground</dt><dd
            ><i class="sw" style:background={t.background ? formatColor(t.background, "hex") : "transparent"}
            ></i>{t.background ? formatColor(t.background, "hex") : "image or gradient"}</dd
          ></div
        ><div
          ><dt class="micro">contrast</dt>{#if tGrade}<dd
              >{t.ratio}:1 <span class={tGrade.aa ? "grade pass" : "grade"}>AA {tGrade.aa ? "pass" : "fail"}</span
              >{" "}<span class={tGrade.aaa ? "grade pass" : "grade"}>AAA {tGrade.aaa ? "pass" : "fail"}</span
              >{" "}<span class="dim">{t.large ? "large text" : "body text"}</span></dd
            >{:else}<dd class="dim">not knowable over an image</dd>{/if}</div
        ></dl
      ></div
    >{/if}<!-- Colour samples -->{#if b.tool() === "color" || b.tool() === "loupe"}<div class="body"
      ><div class="row"
        ><span class="label">copy as</span>{@render formats()}<span class="spacer"></span>{#if hasDropper}<button
            type="button"
            class="act"
            onclick={() => b.eyeDropper()}>Screen picker</button
          >{/if}</div
      >{#if b.samples()[0]}{@const first = b.samples()[0]}<dl class="fields"
          >{#each COLOR_FORMATS as f (f)}<div
              ><dt class="micro">{f}</dt><dd
                ><button type="button" class="value" onclick={() => copy(formatColor(first, f), f)}
                  >{#if f === "hex"}<i class="sw" style:background={formatColor(first, "hex")}></i>{/if}{formatColor(
                    first,
                    f,
                  )}</button
                ></dd
              ></div
            >{/each}</dl
        ><div class="row" role="list" aria-label="Recent samples"
          >{#each b.samples() as c, i (i)}<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role --><button
              type="button"
              role="listitem"
              class="chipsw"
              style:background={formatColor(c, "hex")}
              aria-label={`Copy ${formatColor(c, b.settings.format)}`}
              onclick={() => b.addSample(c)}
            ></button>{/each}</div
        >{:else}<p class="dim">no samples yet</p>{/if}</div
    >{/if}<!-- Accessibility -->{#if b.tool() === "a11y"}<div class="body"
      >{#if b.a11y()}{@const a = b.a11y()!}<dl class="fields"
          ><div><dt class="micro">element</dt><dd>{a.label}</dd></div><div
            ><dt class="micro">role</dt><dd>{a.role}</dd></div
          ><div
            ><dt class="micro">name</dt><dd class={a.control && !a.name ? "warn" : undefined}>{a.name || "none"}</dd
            ></div
          >{#if a.states.length}<div><dt class="micro">states</dt><dd>{a.states.join(", ")}</dd></div>{/if}<div
            ><dt class="micro">tab</dt><dd>{a.tabindex === null ? "not focusable" : `tabindex ${a.tabindex}`}</dd
            ></div
          ><div
            ><dt class="micro">target</dt><dd class={a.control && (a.box.w < 24 || a.box.h < 24) ? "warn" : undefined}
              >{a.box.w}×{a.box.h}</dd
            ></div
          ></dl
        >{/if}<p class="row"
        ><span class="label">stage</span> {b.order().length} tab stops, {b.marks().length} issue{b.marks().length === 1
          ? ""
          : "s"}</p
      >{#if b.marks().length}<ul class="issues"
          >{#each b.marks() as m, i (i)}<li><span class="grade">{m.kind}</span> {m.note}</li>{/each}</ul
        >{/if}</div
    >{/if}<!-- Guides and the layout grid -->{#if b.tool() === "guides"}<div class="body"
      ><form
        class="row"
        onsubmit={(e) => {
          e.preventDefault()
          addGuide()
        }}
        ><div class="seg" role="group" aria-label="Guide direction"
          ><button type="button" aria-pressed={b.guideAxis() === "x"} onclick={() => b.setGuideAxis("x")}
            >Vertical (V)</button
          ><button type="button" aria-pressed={b.guideAxis() === "y"} onclick={() => b.setGuideAxis("y")}
            >Horizontal (H)</button
          ></div
        ><label class="num"
          >at{" "}<input
            value={guideAt}
            type="number"
            min="0"
            max={9999}
            oninput={(e) => (guideAt = +e.currentTarget.value)}
          />{" "}px</label
        ><button type="submit" class="act">Add guide</button></form
      >{#if b.ws().guides.length}<ul class="tags"
          >{#each b.ws().guides as g (g.id)}<li
              >{g.axis === "x" ? "│" : "─"} {Math.round(g.at)}{" "}<button
                type="button"
                class="x"
                aria-label={`Remove the guide at ${Math.round(g.at)}`}
                onclick={() => removeGuide(g.id)}><Icon d={ICONS.close} size={10} /></button
              ></li
            >{/each}</ul
        >{/if}<div class="grid-ctl"
        ><label class="check"
          ><input
            type="checkbox"
            checked={grid.show.columns}
            onchange={(e) => showGrid("columns", e.currentTarget.checked)}
          />{" "}columns</label
        ><label class="num"
          ><input
            type="number"
            min="1"
            max="48"
            value={grid.columns}
            aria-label="Column count"
            onchange={(e) => setGrid("columns", +e.currentTarget.value)}
          /></label
        ><label class="num"
          >gutter{" "}<input
            type="number"
            min="0"
            value={grid.gutter}
            onchange={(e) => setGrid("gutter", +e.currentTarget.value)}
          /></label
        ><label class="num"
          >margin{" "}<input
            type="number"
            min="0"
            value={grid.margin}
            onchange={(e) => setGrid("margin", +e.currentTarget.value)}
          /></label
        ><label class="check"
          ><input
            type="checkbox"
            checked={grid.show.rows}
            onchange={(e) => showGrid("rows", e.currentTarget.checked)}
          />{" "}rows</label
        ><label class="num"
          ><input
            type="number"
            min="1"
            max="48"
            value={grid.rows}
            aria-label="Row count"
            onchange={(e) => setGrid("rows", +e.currentTarget.value)}
          /></label
        ><label class="num"
          >gutter{" "}<input
            type="number"
            min="0"
            value={grid.rowGutter}
            aria-label="Row gutter"
            onchange={(e) => setGrid("rowGutter", +e.currentTarget.value)}
          /></label
        ><label class="check"
          ><input
            type="checkbox"
            checked={grid.show.pixel}
            onchange={(e) => showGrid("pixel", e.currentTarget.checked)}
          />{" "}pixel grid</label
        ><label class="num"
          ><input
            type="number"
            min="2"
            max="128"
            value={grid.pixel}
            aria-label="Pixel grid size"
            onchange={(e) => setGrid("pixel", +e.currentTarget.value)}
          />{" "}px</label
        ></div
      ></div
    >{/if}<!-- Pens -->{#if b.tool() === "pen" || b.tool() === "eraser"}<div class="body"
      ><div class="row"
        ><div class="seg" role="group" aria-label="Pen"
          ><button type="button" aria-pressed={b.settings.pen === "ink"} onclick={() => (b.settings.pen = "ink")}
            >ink</button
          ><button
            type="button"
            aria-pressed={b.settings.pen === "marker"}
            onclick={() => (b.settings.pen = "marker")}>marker</button
          ></div
        >{#if b.settings.pen === "ink"}<label class="num"
            >width{" "}<input
              value={b.settings.inkWidth}
              type="range"
              min="1"
              max="24"
              oninput={(e) => (b.settings.inkWidth = +e.currentTarget.value)}
            />{" "}{b.settings.inkWidth}</label
          >{:else}<label class="num"
            >width{" "}<input
              value={b.settings.markerWidth}
              type="range"
              min="4"
              max="48"
              oninput={(e) => (b.settings.markerWidth = +e.currentTarget.value)}
            />{" "}{b.settings.markerWidth}</label
          >{/if}</div
      ><div class="row" role="radiogroup" aria-label={`${b.settings.pen} colour`}
        >{@render swatches(
          (s) => (b.settings.pen === "ink" ? b.settings.inkSwatch : b.settings.markerSwatch) === s,
          (s) => (b.settings.pen === "ink" ? (b.settings.inkSwatch = s) : (b.settings.markerSwatch = s)),
        )}</div
      ></div
    >{/if}<!-- Arrows and notes take the annotate colour -->{#if b.tool() === "arrow" || b.tool() === "text"}<div
      class="row"
      role="radiogroup"
      aria-label="Annotation colour"
      >{@render swatches(
        (s) => b.settings.annotate === s,
        (s) => (b.settings.annotate = s),
      )}</div
    >{/if}<!-- Selection -->{#if b.tool() === "select"}<div class="row"
      ><span class="label">selected</span> {b.selection().length}<span class="spacer"></span><button
        type="button"
        class="act"
        disabled={!b.selection().length}
        onclick={() => b.removeSelection()}>Delete</button
      ><button type="button" class="act" onclick={() => b.clearAll()}>Clear all</button>{@render svgKey()}</div
    >{/if}<!-- Comments -->{#if b.tool() === "comment"}<div class="body"
      ><div class="row"
        ><input
          value={search}
          type="search"
          class="search"
          placeholder="Search threads"
          aria-label="Search threads"
          oninput={(e) => (search = e.currentTarget.value)}
        /><span class="spacer"></span><button type="button" class="act" onclick={() => b.copyForAgent()}
          >{b.o.send ? "Send to the agent" : "Copy for agent"} (K)</button
        >{@render svgKey()}</div
      >{#if threads.length}<ol class="threads"
          >{#each threads as th (th.id)}<li
              ><button
                type="button"
                class={th.resolved ? "thread resolved" : "thread"}
                onclick={() => b.setOpenThread(th.id)}
                ><span class="n">{th.n}</span><span class="what">{th.messages[0]?.text}</span><span class="dim"
                  >{th.anchor.label}{th.resolved ? ", resolved" : ""}, {th.messages.length}{" "}{th.messages
                    .length === 1
                    ? "message"
                    : "messages"}</span
                ></button
              ></li
            >{/each}</ol
        >{:else}<p class="dim">{search ? "No thread matches." : "No threads yet. Click an element on the stage."}</p
        >{/if}</div
    >{/if}<!-- Capture -->{#if b.capture()}<div class="body"
      >{#if kind === "recording"}<div class="row"
          ><span class="rec" aria-hidden="true"></span><span>Recording {clock(elapsed)} / {clock(MAX_SECONDS)}</span
          ><span class="spacer"></span><button type="button" class="act primary" onclick={() => b.finishRecording()}
            ><Icon d={ICONS.stop} size={12} /> Stop (Esc)</button
          ></div
        >{/if}{#if shot}<img src={shot.url} alt="The captured region" class="shot" /><div class="row"
          ><button type="button" class="act" onclick={copyShot}><Icon d={ICONS.copy} size={12} /> Copy</button
          ><button type="button" class="act" onclick={saveShot}><Icon d={ICONS.download} size={12} /> Download</button
          ><span class="spacer"></span><button type="button" class="act" onclick={() => b.discardCapture()}
            >Discard</button
          ></div
        >{/if}{#if video}{@const c = video}<video
          src={c.url}
          class="shot"
          controls
          muted
          playsinline
          aria-label="The recording"
        ></video><div class="row"
          ><label class="num"
            >in{" "}<input
              type="range"
              min="0"
              max={c.duration}
              step="0.1"
              value={c.start}
              aria-label="Trim start"
              oninput={(e) => trim("start", +e.currentTarget.value)}
            />{" "}{c.start.toFixed(1)}s</label
          ><label class="num"
            >out{" "}<input
              type="range"
              min="0"
              max={c.duration}
              step="0.1"
              value={c.end}
              aria-label="Trim end"
              oninput={(e) => trim("end", +e.currentTarget.value)}
            />{" "}{c.end.toFixed(1)}s</label
          ></div
        ><div class="row"
          ><div class="seg" role="group" aria-label="Export format"
            >{#each types as v (v.mime)}<button
                type="button"
                aria-pressed={b.videoMime() === v.mime}
                onclick={() => b.setVideoMime(v.mime)}>{v.label}</button
              >{/each}</div
          ><span class="spacer"></span><button
            type="button"
            class="act primary"
            disabled={b.busy()}
            onclick={() => b.exportVideo()}
            ><Icon d={ICONS.download} size={12} />{" "}{b.busy()
              ? "Encoding…"
              : b.videoMime() === GIF
                ? "Save GIF"
                : "Save video"}</button
          ><button type="button" class="act" onclick={() => b.discardCapture()}>Discard</button></div
        >{/if}</div
    >{/if}<p class="status" role="status" aria-live="polite">{b.status()}</p></section
>

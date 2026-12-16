<!--
  The measuring layer, drawn in the overlay's SVG layer: X-ray's outlines
  (one path per tone and depth), the inspected box with its padding, margin
  and gap bands, the pointed ghost, typography's lines and baselines,
  accessibility's tab order and flags, Alt distances, kept measurements and
  the distances from the inspected box to the guides. Decorative: the
  readout under the stage says it in words.
-->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Box, Segment } from "@/shared/lib/inspect/geometry"

  /** A 1px outline drawn just outside `x` (CSS `outline: 1px`). */
  const outside = (x: Box) => ({ x: x.x - 0.5, y: x.y - 0.5, width: x.w + 1, height: x.h + 1 })
  /** A 1px outline drawn just inside `x` (a canvas `strokeRect` at +0.5). */
  const inside = (x: Box) =>
    `M${x.x + 0.5} ${x.y + 0.5}h${Math.max(0, x.w - 1)}v${Math.max(0, x.h - 1)}h${-Math.max(0, x.w - 1)}z`
  /** The ring between `outer` and `inner`, filled even-odd. */
  const ring = (outer: Box, inner: Box) =>
    `M${outer.x} ${outer.y}h${outer.w}v${outer.h}h${-outer.w}zM${inner.x} ${inner.y}h${inner.w}v${inner.h}h${-inner.w}z`
  /** `box` grown by `[top, right, bottom, left]` (shrunk where negative). */
  const grow = (box: Box, [t, r, b, l]: number[]): Box => ({
    x: box.x - l,
    y: box.y - t,
    w: box.w + l + r,
    h: box.h + t + b,
  })
  const shrink = (box: Box, s: number[]) =>
    grow(
      box,
      s.map((n) => -n),
    )
  const mid = (s: Segment) => ({ x: (s.x1 + s.x2) / 2, y: (s.y1 + s.y2) / 2 })
</script>

<script lang="ts">
  import { bottom, distances, right } from "@/shared/lib/inspect/geometry"
  import { useBench } from "../context"
  import Label from "./Label.svelte"
  import "./Marks.css"

  let { hatch }: { hatch: string } = $props()
  const b = useBench()

  /** The box every measuring tool lights: inspect, x-ray, type or a11y. */
  const target = $derived.by(() => {
    const r = b.reading()
    if (r) return { box: r.box, label: r.label, reading: r }
    const t = b.typeReading()
    if (t) return { box: t.box, label: t.label, reading: null }
    const a = b.a11y()
    if (a) return { box: a.box, label: `${a.role}${a.name ? ` “${a.name.slice(0, 24)}”` : ""}`, reading: null }
    return null
  })
  /** The target's reading while the layout bands show. */
  const bands = $derived(b.settings.layout ? (target?.reading ?? null) : null)

  /** Distances from the inspected box to the nearest guide on each side. */
  const guideLinks = $derived.by<Segment[]>(() => {
    const t = target
    if (!t || b.tool() !== "inspect") return []
    const box = t.box
    const out: Segment[] = []
    const xs = b
      .ws()
      .guides.filter((g) => g.axis === "x")
      .map((g) => g.at)
    const ys = b
      .ws()
      .guides.filter((g) => g.axis === "y")
      .map((g) => g.at)
    const cy = box.y + box.h / 2
    const cx = box.x + box.w / 2
    const left = Math.max(...xs.filter((x) => x <= box.x), -Infinity)
    const rightG = Math.min(...xs.filter((x) => x >= right(box)), Infinity)
    const top = Math.max(...ys.filter((y) => y <= box.y), -Infinity)
    const bottomG = Math.min(...ys.filter((y) => y >= bottom(box)), Infinity)
    if (Number.isFinite(left) && box.x - left > 0)
      out.push({ x1: left, y1: cy, x2: box.x, y2: cy, value: box.x - left })
    if (Number.isFinite(rightG) && rightG - right(box) > 0)
      out.push({ x1: right(box), y1: cy, x2: rightG, y2: cy, value: rightG - right(box) })
    if (Number.isFinite(top) && box.y - top > 0) out.push({ x1: cx, y1: top, x2: cx, y2: box.y, value: box.y - top })
    if (Number.isFinite(bottomG) && bottomG - bottom(box) > 0)
      out.push({ x1: cx, y1: bottom(box), x2: cx, y2: bottomG, value: bottomG - bottom(box) })
    return out
  })

  const kept = $derived(
    b.ws().measures.map((m) => ({
      ...m,
      segments: distances(m.from.box, m.to.box),
      on: b.isSelected({ kind: "measures", id: m.id }),
    })),
  )
  /** Every distance's value, labelled at its middle (dashed ones are not). */
  const values = $derived(
    [...(b.altMeasure()?.segments ?? []), ...kept.flatMap((m) => m.segments), ...guideLinks].filter((s) => !s.dashed),
  )

  /** X-ray: one path per tone and depth step (deeper is fainter). */
  const xray = $derived.by(() => {
    if (b.tool() !== "xray") return []
    const groups = new Map<string, { layout: boolean; alpha: number; d: string }>()
    for (const x of b.xray()) {
      const alpha = Math.round(Math.max(0.22, 0.85 - x.depth * 0.09) * 100) / 100
      const key = `${x.layout}:${alpha}`
      const g = groups.get(key) ?? { layout: x.layout, alpha, d: "" }
      g.d += inside(x.box)
      groups.set(key, g)
    }
    return [...groups.values()]
  })

  const orderPath = $derived(
    b
      .order()
      .map((o, i) => `${i ? "L" : "M"}${o.x + Math.min(o.w, 10)} ${o.y + Math.min(o.h, 10)}`)
      .join(""),
  )
  const typed = $derived(b.typeReading())
  const aim = $derived(!b.draftThread() ? b.aim() : null)
  const ghost = $derived(b.ghost())
  const alt = $derived(b.altMeasure())
</script>

<!-- A chip naming a box: above it (below near the top), from its start
  (from its end past the stage's middle). -->
{#snippet chip(box: Box, text: string)}{@const below = box.y < 34}{@const end = box.x > b.size().w / 2}<Label
    x={end ? box.x + box.w + 1 : box.x - 1}
    y={below ? box.y + box.h + 5 : box.y - 5}
    align={end ? "end" : "start"}
    valign={below ? "top" : "bottom"}
    {text}
    tone="hl"
    size={10}
    pad={[2, 5]}
  />{/snippet}

<g class="wb-marks marks-scope"
  >{#each xray as x, i (i)}<path
      class={x.layout ? "xray layout" : "xray"}
      d={x.d}
      stroke-opacity={x.alpha}
    />{/each}<!-- Accessibility: the Tab order and the flags. -->{#if b.tool() === "a11y"}{#if b.order().length > 1}<path
        d={orderPath}
        class="order-path"
      />{/if}{#each b.marks() as m, i (i)}<g class="flag"
        ><rect {...outside(m.box)} /><circle cx={m.box.x + m.box.w + 0.5} cy={m.box.y - 0.5} r={6.5} /><text
          x={m.box.x + m.box.w + 0.5}
          y={m.box.y - 0.5}
          text-anchor="middle"
          dominant-baseline="central">!</text
        ></g
      >{/each}{#each b.order() as o, i (i)}<Label
        x={o.x + Math.min(o.w, 10)}
        y={o.y + Math.min(o.h, 10)}
        align="middle"
        valign="middle"
        text={i + 1}
        tone="guide"
        pad={[2, 4]}
        radius={8}
      />{/each}{/if}<!-- Typography: each line's box and baseline. -->{#if typed}{#each typed.lines as l, i (i)}<rect
        class="type-line"
        {...outside(l)}
      />{/each}<path
      class="baseline"
      d={typed.baselines.map((y, i) => `M${typed.lines[i]?.x ?? 0} ${y + 0.5}h${typed.lines[i]?.w ?? 0}`).join("")}
    />{/if}<!-- What a comment would attach to. -->{#if aim}<g class="aim"
      ><rect class="ghost" {...outside(aim.box)} />{@render chip(aim.box, `comment on ${aim.label}`)}</g
    >{/if}<!-- The pointed element while another is pinned. -->{#if ghost}<rect
      class="ghost"
      {...outside(ghost)}
    />{/if}<!-- The target. -->{#if target}<g class="target"
      >{#if bands}<path class="margin" d={ring(grow(target.box, bands.outer), target.box)} /><path
          class="pad"
          d={ring(shrink(target.box, bands.edge), shrink(shrink(target.box, bands.edge), bands.pad))}
        />{#each bands.gaps as g, i (i)}<rect
            class="gapband"
            x={g.x}
            y={g.y}
            width={g.w}
            height={g.h}
            fill={`url(#${hatch})`}
          />{/each}{/if}<rect class="box" {...outside(target.box)} /><path
        class="corners"
        d={[
          [target.box.x - 3, target.box.y - 3],
          [target.box.x + target.box.w - 2, target.box.y - 3],
          [target.box.x - 3, target.box.y + target.box.h - 2],
          [target.box.x + target.box.w - 2, target.box.y + target.box.h - 2],
        ]
          .map(([x, y]) => `M${x} ${y}h5v5h-5z`)
          .join("")}
      />{@render chip(target.box, `${target.label} ${target.box.w}×${target.box.h}`)}</g
    >{/if}<!-- Distances: Alt, kept measurements, guide links. -->{#if alt}{#each [alt.from, alt.to] as x, i (i)}<rect
        x={x.x + 0.5}
        y={x.y + 0.5}
        width={Math.max(0, x.w - 1)}
        height={Math.max(0, x.h - 1)}
        class="dist-box"
      />{/each}{#each alt.segments as s, i (i)}<line
        x1={s.x1}
        y1={s.y1}
        x2={s.x2}
        y2={s.y2}
        class={s.dashed ? "dist dashed" : "dist"}
      />{/each}{/if}{#each kept as m (m.id)}{#each m.segments as s, i (i)}<line
        x1={s.x1}
        y1={s.y1}
        x2={s.x2}
        y2={s.y2}
        class={`${s.dashed ? "dist dashed" : "dist"}${m.on ? " on" : ""}`}
      />{/each}{/each}{#each guideLinks as s, i (i)}<line
      x1={s.x1}
      y1={s.y1}
      x2={s.x2}
      y2={s.y2}
      class="dist dashed"
    />{/each}{#each values as s, i (i)}<Label
      x={mid(s).x}
      y={mid(s).y}
      align="middle"
      valign="middle"
      text={s.value}
      tone="guide"
    />{/each}</g
>

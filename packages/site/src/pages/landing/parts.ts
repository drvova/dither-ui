// The landing's parts whose code never comes with its first load (DESIGN.md,
// Performance): the kit's heavy engines that art below the first screen
// shows (the world engine with its model parsers, the charts), the hero
// console's model (drawn only when asked for) and the bento's heavy cards
// (the shader's WebGL engine, the fluid's engine, the translator's utility
// map). `Later` stands each in its place and loads it
// as it nears the view, `NEAR` ahead. Nothing here imports a part
// statically, so each is a chunk of its own. A part the server prints in
// place is `printed`: a server loads those first (`printParts`, awaited by
// the landing's route) and `Later` renders it from `printedOf`; the rest
// (the shader, the fluid, the styling card) are drawn in a browser only.
import type { Component } from "svelte"
// The charts' stylesheet comes with the page: the server prints the charts
// in place, styled before their code arrives.
import "@dither-ui/kit/engine/chart.css"
import type { DitherShaderProps, DitherWorldProps, FerrofluidProps, SparklineProps } from "@dither-ui/kit"

/** How far ahead of the view a part loads. */
export const NEAR = "600px 0px"

/** What tells a part it nears the view: what its host prints, for a host
 * may stand as `display: contents`, which has no box an observer sees;
 * the host itself while it prints nothing. */
export const sighted = (host: HTMLElement): Element[] => (host.children.length ? [...host.children] : [host])

/** A part that comes later: its chunk, and whether a server prints it. */
export interface Part<P extends Record<string, unknown>> {
  load: () => Promise<{ default: Component<P> }>
  printed?: true
}

/** The world engine, raising the brand (`BrandBuild`). */
export const WORLD: Part<DitherWorldProps> = {
  load: () => import("@dither-ui/kit/svelte/world/DitherWorld.svelte"),
  printed: true,
}

/** The bento's model card. */
export const WORLD_ART: Part<{ model: number; colors: string[]; playing: boolean }> = {
  load: () => import("./WorldArt.svelte"),
  printed: true,
}

/** The bento's area chart. */
export const AREA_ART: Part<{ seed: number }> = {
  load: () => import("./AreaArt.svelte"),
  printed: true,
}

/** A sparkline: the stat card's, the Deploys screen's. */
export const SPARKLINE: Part<SparklineProps> = {
  load: () => import("@dither-ui/kit/svelte/charts/Sparkline.svelte"),
  printed: true,
}

/** The bento's shader card. */
export const SHADER: Part<DitherShaderProps> = {
  load: () => import("@dither-ui/kit/svelte/shader/DitherShader.svelte"),
}

/** The bento's fluid card. */
export const FERROFLUID: Part<FerrofluidProps> = {
  load: () => import("@dither-ui/kit/svelte/backgrounds/Ferrofluid.svelte"),
}

/** The bento's styling card. */
export const EXPORT_SCENE: Part<Record<string, never>> = {
  load: () => import("./ExportScene.svelte"),
}

/** The hero console's model, drawn only once the reader asks for it. */
export const MARK_ART: Part<{ turning: boolean }> = {
  load: () => import("./MarkArt.svelte"),
}

/** A part of any props, as the table holds it. */
type AnyPart = Part<any>

const PARTS: AnyPart[] = [WORLD, WORLD_ART, AREA_ART, SPARKLINE, SHADER, FERROFLUID, EXPORT_SCENE, MARK_ART]

/** The printed parts' components, once a server has loaded them. */
const printing = new Map<AnyPart, Component<Record<string, unknown>>>()

/** Load every printed part's module: a server awaits it before it renders
 * the landing (`routes/+page.ts`). */
export async function printParts(): Promise<void> {
  await Promise.all(
    PARTS.filter((p) => p.printed && !printing.has(p)).map(async (p) => printing.set(p, (await p.load()).default)),
  )
}

/** The component a server prints for `part`, or none for a part a browser
 * draws. A printed part rendered before `printParts` is an error, never a
 * page silently missing its art. */
export function printedOf(part: AnyPart): Component<Record<string, unknown>> | undefined {
  if (!part.printed) return undefined
  const printed = printing.get(part)
  if (!printed) throw new Error("a printed part rendered before printParts() loaded it (routes/+page.ts)")
  return printed
}

// A frame's 8 resize handles: the key pressed on the frame (unseen, its reach
// in `Artboard.css`) and the knob the canvas's SVG layer draws
// (`Overlay.svelte`), with where each stands on its frame's box.
export type ResizeDir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

export const HANDLES: { dir: ResizeDir; class: string }[] = [
  { dir: "nw", class: "-left-1.5 -top-1.5 cursor-nwse-resize" },
  { dir: "n", class: "-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize" },
  { dir: "ne", class: "-right-1.5 -top-1.5 cursor-nesw-resize" },
  { dir: "e", class: "-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize" },
  { dir: "se", class: "-bottom-1.5 -right-1.5 cursor-nwse-resize" },
  { dir: "s", class: "-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize" },
  { dir: "sw", class: "-bottom-1.5 -left-1.5 cursor-nesw-resize" },
  { dir: "w", class: "-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize" },
]

/** Where each handle stands on its frame's box, 0..1 on each axis. */
export const AT: Record<ResizeDir, [number, number]> = {
  nw: [0, 0],
  n: [0.5, 0],
  ne: [1, 0],
  e: [1, 0.5],
  se: [1, 1],
  s: [0.5, 1],
  sw: [0, 1],
  w: [0, 0.5],
}

/** The selection's marquee on the screen, from where the press began. */
export type Marquee = { x1: number; y1: number; x2: number; y2: number }

/** What the canvas hands the page that holds it: its element, and the layer
 * the frames stand in (what the workbench inspects). */
export type CanvasApi = { host: HTMLElement; world: HTMLElement }

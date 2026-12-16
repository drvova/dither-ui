// The page `css-motion.spec.ts` bundles and opens in a real browser: the
// kit's CSS-driven components mounted one by one (`CssMotionPiece.svelte`),
// and the kit clock's two doors, so the spec can direct a moment and read
// what CSS shows at it.
import { release, seek } from "@dither-ui/kit"
import "@dither-ui/kit/engine/theme.css"
import { mount, unmount } from "svelte"
import CssMotionPiece from "./CssMotionPiece.svelte"

declare global {
  interface Window {
    kit: { mount: (name: string) => void; unmount: () => void; seek: (ms: number) => void; release: () => void }
  }
}

const stage = document.getElementById("stage")!
let piece: ReturnType<typeof mount> | null = null
const drop = () => {
  if (piece) void unmount(piece)
  piece = null
}
window.kit = {
  mount: (name) => {
    drop()
    piece = mount(CssMotionPiece, { target: stage, props: { name } })
  },
  unmount: drop,
  seek,
  release,
}

// The world's GPU engine on Threlte, made the way the engine's own is
// (`createWorldGpu`): one call, one rasterizer. three.js and Threlte load
// when a world first asks for the GPU (most worlds never do), and until
// they stand every raster is declined with no problem to tell, so the CPU
// engine paints meanwhile; `onReady` says when to paint again. Its Threlte
// canvas is mounted into a box of its own that is never in the page (the
// raster draws into a render target and is read back; nothing shows it),
// so the world's markup is the same on either engine.

import { createGl } from "@dither-ui/kit/engine/gl.ts"
import type { WorldGpu } from "@dither-ui/kit/engine/world-gl.ts"

/** Said as the engine's own WebGL pass says it: three.js needs WebGL2. */
function whyNot(): string {
  const probe = createGl()
  const problem = probe && !probe.webgl2 ? "the GPU engine needs WebGL2" : "WebGL is not available"
  probe?.dispose()
  return problem
}

export function createThrelteWorldGpu(onReady: () => void): WorldGpu {
  let ready: WorldGpu | null = null
  let dispose: (() => void) | null = null
  let gone = false
  let problem = typeof WebGL2RenderingContext === "undefined" ? whyNot() : ""
  if (!problem)
    Promise.all([import("svelte"), import("./WorldGpuHost.svelte")])
      .then(([{ flushSync, mount, unmount }, { default: WorldGpuHost }]) => {
        if (gone) return
        const host = mount(WorldGpuHost, {
          target: document.createElement("div"),
          props: { onready: (gpu: WorldGpu) => (ready = gpu) },
        })
        dispose = () => void unmount(host)
        flushSync()
        if (!ready) problem = whyNot()
        onReady()
      })
      .catch(() => {
        if (gone) return
        problem = whyNot()
        onReady()
      })
  return {
    problem: () => problem,
    rasterize: (world, view, target, style) => (ready ? ready.rasterize(world, view, target, style) : false),
    dispose() {
      gone = true
      dispose?.()
      dispose = null
      ready = null
    },
  }
}

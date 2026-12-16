<!-- A Threlte canvas that renders on demand only (each raster asks), with
  no tone mapping or colour conversion between the raster shaders and the
  read-back: what hosts `ThrelteRaster`. -->
<script lang="ts">
  import { Canvas } from "@threlte/core"
  import { NoToneMapping, WebGLRenderer } from "three"
  import type { WorldGpu } from "@dither-ui/kit/engine/world-gl.ts"
  import ThrelteRaster from "./ThrelteRaster.svelte"

  let { onready }: { onready: (gpu: WorldGpu) => void } = $props()

  const createRenderer = (canvas: HTMLCanvasElement) =>
    new WebGLRenderer({ canvas, alpha: true, antialias: false, depth: true, stencil: false })
</script>

<Canvas renderMode="manual" toneMapping={NoToneMapping} dpr={1} {createRenderer}>
  <ThrelteRaster {onready} />
</Canvas>

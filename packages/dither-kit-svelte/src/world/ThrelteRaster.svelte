<!-- The world's GPU engine on Threlte: inside a Threlte canvas, the faces of
  a world as three.js meshes under the engine's raster shaders
  (`RASTER_VERTEX` / `RASTER_FRAGMENT` in `@dither-ui/kit/engine/world-gl.ts`),
  drawn into a two-attachment render target at the cell resolution and read
  back into a `WorldTarget` the way the engine's own WebGL pass reads it
  (`unpackRaster`): stage two never knows which engine filled the target.
  It hands its rasterizer to `onready` once Threlte's renderer stands. -->
<script lang="ts">
  import { T, useThrelte } from "@threlte/core"
  import {
    BufferAttribute,
    BufferGeometry,
    DoubleSide,
    FrontSide,
    GLSL3,
    Group,
    LessDepth,
    Mesh,
    NearestFilter,
    NoBlending,
    RawShaderMaterial,
    Uniform,
    Vector2,
    Vector3,
    Vector4,
    WebGLRenderer,
    WebGLRenderTarget,
    type IUniform,
  } from "three"
  import type { WorldMesh, WorldStyle } from "@dither-ui/kit/engine/world.ts"
  import {
    RASTER_FRAGMENT,
    RASTER_VERTEX,
    rasterArrays,
    rasterFrame,
    rasterGrain,
    rasterGrainKey,
    rasterModel,
    unpackRaster,
    type RasterFrame,
    type WorldGpu,
  } from "@dither-ui/kit/engine/world-gl.ts"
  import { onMount } from "svelte"

  let { onready }: { onready: (gpu: WorldGpu) => void } = $props()

  const { renderer, scene, camera } = useThrelte<WebGLRenderer>()
  const group = new Group()

  // The frame's uniforms, one set every mesh's material shares.
  const frameUniforms = {
    uCenter: new Uniform(new Vector3()),
    uRot: new Uniform(new Vector4()),
    uCam: new Uniform(new Vector4()),
    uDepth: new Uniform(new Vector2()),
    uLights: new Uniform(Array.from({ length: 8 }, () => new Vector4())),
    uLightCount: new Uniform(0),
    uGrain: new Uniform(0),
  }
  function setFrame(frame: RasterFrame) {
    frameUniforms.uCenter.value.set(...frame.center)
    frameUniforms.uRot.value.set(...frame.rot)
    frameUniforms.uCam.value.set(...frame.cam)
    frameUniforms.uDepth.value.set(...frame.depth)
    frameUniforms.uLights.value.forEach((v, i) => v.fromArray(frame.lights, i * 4))
    frameUniforms.uLightCount.value = frame.lightCount
    frameUniforms.uGrain.value = frame.grain
  }

  type Drawn = { mesh: Mesh<BufferGeometry, RawShaderMaterial>; grainKey: string; expanded: boolean }
  let drawn = new WeakMap<WorldMesh, Drawn>()
  const made = new Set<Drawn>()

  /** A world mesh as a three.js mesh: its arrays under the raster pass's
   * attribute names, a constant attribute laid out whole where the WebGL
   * pass sets one value for all. */
  function meshOf(mesh: WorldMesh): Drawn {
    let d = drawn.get(mesh)
    if (d) return d
    const arrays = rasterArrays(mesh)
    const vertices = arrays.expanded ? arrays.count : mesh.positions.length / 3
    const geometry = new BufferGeometry()
    geometry.setAttribute("p", new BufferAttribute(arrays.positions, 3))
    geometry.setAttribute(
      "c",
      new BufferAttribute(arrays.colors ?? new Float32Array(vertices).fill((mesh.color + 1) / 255), 1),
    )
    geometry.setAttribute("t", new BufferAttribute(arrays.uvs ?? new Float32Array(vertices * 2), 2))
    geometry.setAttribute("g", new BufferAttribute(new Float32Array(vertices).fill(1), 1))
    if (arrays.indices) geometry.setIndex(new BufferAttribute(arrays.indices, 1))
    // No `position` attribute: the draw's length is the mesh's own.
    geometry.setDrawRange(0, arrays.count)
    const uniforms: Record<string, IUniform> = {
      ...frameUniforms,
      uModel: new Uniform(new Float32Array(16)),
      uHasUv: new Uniform(arrays.uvs ? 1 : 0),
    }
    const material = new RawShaderMaterial({
      vertexShader: RASTER_VERTEX(true).replace("#version 300 es\n", ""),
      fragmentShader: RASTER_FRAGMENT(true).replace("#version 300 es\n", ""),
      glslVersion: GLSL3,
      uniforms,
      side: mesh.solid ? FrontSide : DoubleSide,
      depthFunc: LessDepth,
      blending: NoBlending,
    })
    const m = new Mesh(geometry, material)
    m.frustumCulled = false
    m.matrixAutoUpdate = false
    d = { mesh: m, grainKey: "", expanded: arrays.expanded }
    drawn.set(mesh, d)
    made.add(d)
    return d
  }

  let target: WebGLRenderTarget | null = null
  let pixels = new Uint8Array(0)
  let uvPixels = new Uint8Array(0)

  function targetFor(cols: number, rows: number): WebGLRenderTarget {
    if (target && target.width === cols && target.height === rows) return target
    target?.dispose()
    target = new WebGLRenderTarget(cols, rows, {
      count: 2,
      depthBuffer: true,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      generateMipmaps: false,
    })
    return target
  }

  const gpu: WorldGpu = {
    problem: () => "",
    rasterize(world, view, out, style: WorldStyle) {
      const cols = out.width
      const rows = out.height
      const rt = targetFor(Math.max(1, cols), Math.max(1, rows))
      const frame = rasterFrame(world, view, cols, rows, style)
      setFrame(frame)
      group.clear()
      if (cols > 0 && rows > 0)
        for (const mesh of world.meshes) {
          if (mesh.kind !== "faces") continue
          const d = meshOf(mesh)
          const geometry = d.mesh.geometry
          if (frame.grain > 0) {
            const key = rasterGrainKey(style)
            if (d.grainKey !== key) {
              geometry.setAttribute("g", new BufferAttribute(rasterGrain(mesh, world, style, d.expanded), 1))
              d.grainKey = key
            }
          } else if (d.grainKey) {
            geometry.setAttribute("g", new BufferAttribute(new Float32Array(geometry.getAttribute("g").count).fill(1), 1))
            d.grainKey = ""
          }
          ;(d.mesh.material.uniforms.uModel!.value as Float32Array).set(rasterModel(mesh, frame))
          group.add(d.mesh)
        }
      renderer.setRenderTarget(rt)
      renderer.setClearColor(0x000000, 0)
      renderer.clear(true, true, false)
      renderer.render(scene, camera.current)
      renderer.setRenderTarget(null)
      const n = cols * rows * 4
      if (pixels.length !== n) pixels = new Uint8Array(n)
      if (uvPixels.length !== n) uvPixels = new Uint8Array(n)
      if (n) {
        renderer.readRenderTargetPixels(rt, 0, 0, cols, rows, pixels, undefined, 0)
        renderer.readRenderTargetPixels(rt, 0, 0, cols, rows, uvPixels, undefined, 1)
      }
      unpackRaster(pixels, uvPixels, out, frame, world, view)
      return true
    },
    dispose() {
      group.clear()
      for (const d of made) {
        d.mesh.geometry.dispose()
        d.mesh.material.dispose()
      }
      made.clear()
      drawn = new WeakMap()
      target?.dispose()
      target = null
    },
  }

  onMount(() => {
    // Every raster renders when the world's surface loop asks: no frame
    // loop of Threlte's own runs beside it.
    renderer.setAnimationLoop(null)
    renderer.autoClear = false
    onready(gpu)
    return gpu.dispose
  })
</script>

<T is={group} />

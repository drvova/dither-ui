// The world's GPU engine: the same stage-one contract as `rasterizeWorld`
// (world.ts) — flat Lambert under the camera's lights, back faces culled on
// solid meshes, the grain in the shade — rasterized by WebGL at the cell
// resolution and read back into a WorldTarget: R the shade, G+B a 16-bit
// depth from the eye, A the palette index + 1. Stage two (`paintTarget`)
// never knows which engine filled the target, so the dither, outlines, line
// sets and point sets are identical. Big meshes rasterize here in the time
// the CPU engine needs for a small one; the CPU engine stays the byte-exact
// default. Node animation poses on the GPU through a per-mesh matrix. On
// WebGL2 the pass draws into two attachments — the target and the texture
// coordinates (`packUv`'s encoding) — so textures and `dk_uv` work on both
// engines; WebGL1 leaves the uvs unset.

import {
  buildProgram,
  type ChannelInput,
  type Channels,
  createChannels,
  createGl,
  type Gl,
  type GlHandle,
  uploadRows,
} from "./gl"
import type { Rgb } from "./palette"
import { wrapMaterial } from "./shader"
import {
  cameraOf,
  layCapture,
  meshGrain,
  nodeMatrices,
  packTarget,
  packUv,
  type World,
  type WorldMesh,
  type WorldStyle,
  type WorldTarget,
  type WorldView,
} from "./world"

/** The raster pass's vertex shader (`es3`: GLSL ES 3.00, WebGL2). */
export const RASTER_VERTEX = (
  es3: boolean,
) => `${es3 ? "#version 300 es\n#define IN in\n#define OUT out\n" : "#define IN attribute\n#define OUT varying\n"}
IN vec3 p;
IN float g;
IN float c;
IN vec2 t;
uniform mat4 uModel;
uniform vec3 uCenter;
uniform vec4 uRot;   // cos yaw, sin yaw, cos pitch, sin pitch
uniform vec4 uCam;   // dist, scale, cols/2, rows/2
uniform vec2 uDepth; // near, span
OUT vec3 vPos;
OUT float vGrain;
OUT float vIndex;
OUT vec2 vUv;
void main() {
  vec3 w = (uModel * vec4(p, 1.0)).xyz - uCenter;
  float x1 = w.x * uRot.x + w.z * uRot.y;
  float z1 = -w.x * uRot.y + w.z * uRot.x;
  float y2 = w.y * uRot.z - z1 * uRot.w;
  float z2 = w.y * uRot.w + z1 * uRot.z - uCam.x;
  vPos = vec3(x1, y2, z2);
  vGrain = g;
  vIndex = c;
  vUv = t;
  float depth = max(-z2, 1e-6);
  float zn = (depth - uDepth.x) / uDepth.y * 2.0 - 1.0;
  gl_Position = vec4(x1 * uCam.y / uCam.z, y2 * uCam.y / uCam.w, zn * depth, depth);
}
`

/** The raster pass's fragment shader: the target in attachment 0, on
 * WebGL2 the uvs (`packUv`'s encoding) in attachment 1. */
export const RASTER_FRAGMENT = (
  es3: boolean,
) => `${es3 ? "#version 300 es\nprecision highp float;\n#define IN in\nlayout(location = 0) out vec4 fragColor;\nlayout(location = 1) out vec4 uvColor;\n" : "#extension GL_OES_standard_derivatives : enable\nprecision highp float;\n#define IN varying\n#define fragColor gl_FragColor\n"}
IN vec3 vPos;
IN float vGrain;
IN float vIndex;
IN vec2 vUv;
uniform vec4 uLights[8];
uniform int uLightCount;
uniform vec2 uDepth;
uniform float uGrain;
uniform float uHasUv;
void main() {
  vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
  float lit = 0.0;
  for (int i = 0; i < 8; i++) {
    if (i >= uLightCount) break;
    float d = dot(n, uLights[i].xyz);
    if (d > 0.0) lit += d * uLights[i].w;
  }
  float shade = min(1.0, 0.15 + 0.85 * lit);
  shade *= 1.0 - uGrain * (1.0 - vGrain);
  float depth = (-vPos.z - uDepth.x) / uDepth.y;
  float code = clamp(depth, 0.0, 1.0) * 65535.0;
  float hi = floor(code / 256.0);
  float lo = code - hi * 256.0;
  fragColor = vec4(shade, hi / 255.0, lo / 255.0, vIndex);
${
  es3
    ? `  float s = (vUv.x > 1.0 || vUv.x < 0.0) ? fract(vUv.x) : vUv.x;
  float t = (vUv.y > 1.0 || vUv.y < 0.0) ? fract(vUv.y) : vUv.y;
  float se = s * 65535.0;
  float sh = floor(se / 256.0);
  float te = uHasUv > 0.5 ? 1.0 + t * 65534.0 : 0.0;
  float th = floor(te / 256.0);
  uvColor = vec4(sh / 255.0, (se - sh * 256.0) / 255.0, th / 255.0, (te - th * 256.0) / 255.0);
`
    : ""
}}
`

/** A faces mesh as the raster pass's vertex arrays: indexed, or expanded
 * per triangle when the mesh colours its faces (the colour index rides as
 * a vertex attribute, `(index + 1) / 255`). */
export type RasterArrays = {
  positions: Float32Array
  /** The triangles' vertex indices; null when expanded. */
  indices: Uint32Array | null
  /** Per-vertex colour; null when the mesh is one colour. */
  colors: Float32Array | null
  uvs: Float32Array | null
  count: number
  expanded: boolean
}

export function rasterArrays(mesh: WorldMesh): RasterArrays {
  if (!mesh.triColors)
    return {
      positions: mesh.positions,
      indices: mesh.indices,
      colors: null,
      uvs: mesh.uv,
      count: mesh.indices.length,
      expanded: false,
    }
  const n = mesh.indices.length
  const xyz = new Float32Array(n * 3)
  const col = new Float32Array(n)
  const st = mesh.uv ? new Float32Array(n * 2) : null
  for (let i = 0; i < n; i++) {
    const v = mesh.indices[i] * 3
    xyz[i * 3] = mesh.positions[v]
    xyz[i * 3 + 1] = mesh.positions[v + 1]
    xyz[i * 3 + 2] = mesh.positions[v + 2]
    col[i] = (mesh.triColors[Math.floor(i / 3)] + 1) / 255
    if (st && mesh.uv) {
      st[i * 2] = mesh.uv[mesh.indices[i] * 2]
      st[i * 2 + 1] = mesh.uv[mesh.indices[i] * 2 + 1]
    }
  }
  return { positions: xyz, indices: null, colors: col, uvs: st, count: n, expanded: true }
}

/** The grain a mesh's vertices carry, laid as `arrays` lays them; the key
 * says when it must be made again. */
export function rasterGrain(mesh: WorldMesh, world: World, style: WorldStyle, expanded: boolean): Float32Array {
  const g = meshGrain(mesh, world, style.seed ?? 0, style.grainScale ?? 4)
  if (!expanded) return g
  const data = new Float32Array(mesh.indices.length)
  for (let i = 0; i < mesh.indices.length; i++) data[i] = g[mesh.indices[i]]
  return data
}

export const rasterGrainKey = (style: WorldStyle): string => `${style.seed ?? 0}:${style.grainScale ?? 4}`

/** One raster frame's uniforms, shared by every mesh but its `uModel`. */
export type RasterFrame = {
  camera: ReturnType<typeof cameraOf>
  center: [number, number, number]
  /** cos yaw, sin yaw, cos pitch, sin pitch */
  rot: [number, number, number, number]
  /** dist, scale, cols/2, rows/2 */
  cam: [number, number, number, number]
  /** near, span */
  depth: [number, number]
  lights: Float32Array
  lightCount: number
  grain: number
  /** Each node's pose at the frame's time; null for a world of no nodes. */
  nodes: number[][] | null
}

export function rasterFrame(world: World, view: WorldView, cols: number, rows: number, style: WorldStyle): RasterFrame {
  const c = cameraOf(world, view, Math.max(1, cols), Math.max(1, rows))
  const lights = new Float32Array(32)
  const count = Math.min(8, c.lights.length / 4)
  lights.set(c.lights.slice(0, count * 4))
  return {
    camera: c,
    center: [world.center[0], world.center[1], world.center[2]],
    rot: [c.cy, c.sy, c.cp, c.sp],
    cam: [c.dist, c.scale, cols / 2, rows / 2],
    depth: [c.near, c.span],
    lights,
    lightCount: count,
    grain: Math.max(0, Math.min(1, style.grain ?? 0)),
    nodes: world.nodes.length ? nodeMatrices(world, view.time ?? 0) : null,
  }
}

/** The pose a mesh is drawn at, column-major; the identity for a mesh of no node. */
export function rasterModel(mesh: WorldMesh, frame: RasterFrame): Float32Array {
  const m = mesh.node >= 0 && frame.nodes ? frame.nodes[mesh.node] : null
  return m ? new Float32Array(m) : new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
}

/** The raster pass's read-back (rows bottom-up) unpacked into `target`:
 * `uvPixels` null where the pass drew no uvs (WebGL1). */
export function unpackRaster(
  pixels: Uint8Array,
  uvPixels: Uint8Array | null,
  target: WorldTarget,
  frame: RasterFrame,
  world: World,
  view: WorldView,
): void {
  const cols = target.width
  const rows = target.height
  const c = frame.camera
  const { shade, depth, index, uv } = target
  for (let y = 0; y < rows; y++) {
    const src = (rows - 1 - y) * cols
    for (let x = 0; x < cols; x++) {
      const s = (src + x) * 4
      const i = y * cols + x
      const a = pixels[s + 3]
      if (!a) {
        index[i] = 0
        depth[i] = Infinity
        shade[i] = 0
        uv[i * 2] = 0
        uv[i * 2 + 1] = 0
        continue
      }
      index[i] = a
      shade[i] = pixels[s] / 255
      depth[i] = c.near + ((pixels[s + 1] * 256 + pixels[s + 2]) / 65535) * c.span
      const te = uvPixels ? uvPixels[s + 2] * 256 + uvPixels[s + 3] : 0
      uv[i * 2] = te ? (uvPixels![s] * 256 + uvPixels![s + 1]) / 65535 : -1
      uv[i * 2 + 1] = te ? (te - 1) / 65534 : 0
    }
  }
  layCapture(world, view, target)
}

type Buffers = {
  pos: WebGLBuffer
  idx: WebGLBuffer | null
  color: WebGLBuffer | null
  uv: WebGLBuffer | null
  grain: WebGLBuffer | null
  grainKey: string
  count: number
  expanded: boolean
}

export type WorldGpu = {
  /** Fill `target` for one frame; false when WebGL (or an extension) is missing. */
  rasterize: (world: World, view: WorldView, target: WorldTarget, style: WorldStyle) => boolean
  /** The reason the engine declined, for an honest note. */
  problem: () => string
  dispose: () => void
}

/** A GPU engine instance (one context, buffers cached per mesh). A shared
 * `GlHandle` (one context per component, used by the material pass too)
 * stays the caller's to dispose. */
export function createWorldGpu(shared?: GlHandle): WorldGpu {
  let handle: GlHandle | null | undefined = shared
  let program: WebGLProgram | null = null
  let problem = ""
  let pixels: Uint8Array = new Uint8Array(0)
  let uvPixels = new Uint8Array(0)
  let buffers = new WeakMap<WorldMesh, Buffers>()
  const uniforms: Record<string, WebGLUniformLocation | null> = {}
  let generation = 0
  // WebGL2 draws into its own framebuffer: the target and the uv map side by side.
  let fbo: WebGLFramebuffer | null = null
  let fboTex: (WebGLTexture | null)[] = []
  let fboDepth: WebGLRenderbuffer | null = null
  let fboW = 0
  let fboH = 0

  /** Bind the two-attachment framebuffer (WebGL2), sized to the target; false on WebGL1 or when it cannot complete. */
  const bindOutput = (gl: Gl, webgl2: boolean, cols: number, rows: number): boolean => {
    if (!webgl2) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      return false
    }
    const gl2 = gl as WebGL2RenderingContext
    if (!fbo) {
      fbo = gl2.createFramebuffer()
      fboDepth = gl2.createRenderbuffer()
      fboTex = [gl2.createTexture(), gl2.createTexture()]
      fboW = 0
    }
    gl2.bindFramebuffer(gl2.FRAMEBUFFER, fbo)
    if (fboW !== cols || fboH !== rows) {
      fboTex.forEach((tex, i) => {
        gl2.bindTexture(gl2.TEXTURE_2D, tex)
        gl2.texImage2D(gl2.TEXTURE_2D, 0, gl2.RGBA, cols, rows, 0, gl2.RGBA, gl2.UNSIGNED_BYTE, null)
        gl2.texParameteri(gl2.TEXTURE_2D, gl2.TEXTURE_MIN_FILTER, gl2.NEAREST)
        gl2.texParameteri(gl2.TEXTURE_2D, gl2.TEXTURE_MAG_FILTER, gl2.NEAREST)
        gl2.framebufferTexture2D(gl2.FRAMEBUFFER, gl2.COLOR_ATTACHMENT0 + i, gl2.TEXTURE_2D, tex, 0)
      })
      gl2.bindRenderbuffer(gl2.RENDERBUFFER, fboDepth)
      gl2.renderbufferStorage(gl2.RENDERBUFFER, gl2.DEPTH_COMPONENT16, cols, rows)
      gl2.framebufferRenderbuffer(gl2.FRAMEBUFFER, gl2.DEPTH_ATTACHMENT, gl2.RENDERBUFFER, fboDepth)
      gl2.drawBuffers([gl2.COLOR_ATTACHMENT0, gl2.COLOR_ATTACHMENT1])
      fboW = cols
      fboH = rows
    }
    if (gl2.checkFramebufferStatus(gl2.FRAMEBUFFER) === gl2.FRAMEBUFFER_COMPLETE) return true
    gl2.bindFramebuffer(gl2.FRAMEBUFFER, null)
    return false
  }

  const setup = (): Gl | null => {
    if (handle === undefined) {
      handle = createGl()
      if (!handle) problem = "WebGL is not available"
    }
    if (!handle || handle.lost()) return null
    const gl = handle.gl
    // A restored context holds none of what was made before.
    if (generation !== handle.generation()) {
      generation = handle.generation()
      program = null
      buffers = new WeakMap()
      fbo = null
      fboDepth = null
      fboTex = []
    }
    if (!program) {
      if (
        !handle.webgl2 &&
        !(gl.getExtension("OES_standard_derivatives") && gl.getExtension("OES_element_index_uint"))
      ) {
        problem = "the GPU engine needs WebGL2"
        return null
      }
      const built = buildProgram(gl, RASTER_VERTEX(handle.webgl2), RASTER_FRAGMENT(handle.webgl2), ["p", "g", "c", "t"])
      if (typeof built === "string") {
        problem = built
        return null
      }
      program = built
      for (const name of ["uModel", "uCenter", "uRot", "uCam", "uDepth", "uLights", "uLightCount", "uGrain", "uHasUv"])
        uniforms[name] = gl.getUniformLocation(program, name)
    }
    // Per-pass state: the material pass on the same context sets its own.
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LESS)
    gl.disable(gl.BLEND)
    gl.frontFace(gl.CCW)
    gl.cullFace(gl.BACK)
    return gl
  }

  /** Per-mesh GPU buffers: indexed, or expanded per triangle when the mesh
   * colours its faces (the colour index rides as a vertex attribute). */
  const buffersFor = (gl: Gl, mesh: WorldMesh, world: World, style: WorldStyle): Buffers | null => {
    let b = buffers.get(mesh)
    if (!b) {
      const arrays = rasterArrays(mesh)
      const upload = (data: Float32Array | null): WebGLBuffer | null => {
        if (!data) return null
        const buf = gl.createBuffer()
        if (buf) {
          gl.bindBuffer(gl.ARRAY_BUFFER, buf)
          gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
        }
        return buf
      }
      const pos = gl.createBuffer()
      if (!pos) return null
      gl.bindBuffer(gl.ARRAY_BUFFER, pos)
      gl.bufferData(gl.ARRAY_BUFFER, arrays.positions, gl.STATIC_DRAW)
      let idx: WebGLBuffer | null = null
      if (arrays.indices) {
        idx = gl.createBuffer()
        if (!idx) return null
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx)
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, arrays.indices, gl.STATIC_DRAW)
      }
      b = {
        pos,
        idx,
        color: upload(arrays.colors),
        uv: upload(arrays.uvs),
        grain: null,
        grainKey: "",
        count: arrays.count,
        expanded: arrays.expanded,
      }
      buffers.set(mesh, b)
    }
    const amount = style.grain ?? 0
    if (amount > 0) {
      const key = rasterGrainKey(style)
      if (!b.grain || b.grainKey !== key) {
        b.grain = b.grain ?? gl.createBuffer()
        if (b.grain) {
          gl.bindBuffer(gl.ARRAY_BUFFER, b.grain)
          gl.bufferData(gl.ARRAY_BUFFER, rasterGrain(mesh, world, style, b.expanded), gl.STATIC_DRAW)
          b.grainKey = key
        }
      }
    }
    return b
  }

  return {
    problem: () => problem,
    rasterize(world, view, target, style) {
      const gl = setup()
      if (!gl || !handle || !program) return false
      const cols = target.width
      const rows = target.height
      handle.size(cols, rows)
      const mrt = bindOutput(gl, handle.webgl2, Math.max(1, cols), Math.max(1, rows))
      gl.viewport(0, 0, cols, rows)
      gl.clearColor(0, 0, 0, 0)
      gl.clearDepth(1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const frame = rasterFrame(world, view, cols, rows, style)
      if (world.meshes.length && cols > 0 && rows > 0) {
        const amount = frame.grain
        gl.useProgram(program)
        gl.uniform3f(uniforms.uCenter, ...frame.center)
        gl.uniform4f(uniforms.uRot, ...frame.rot)
        gl.uniform4f(uniforms.uCam, ...frame.cam)
        gl.uniform2f(uniforms.uDepth, ...frame.depth)
        gl.uniform4fv(uniforms.uLights, frame.lights)
        gl.uniform1i(uniforms.uLightCount, frame.lightCount)
        gl.uniform1f(uniforms.uGrain, amount)
        for (const mesh of world.meshes) {
          if (mesh.kind !== "faces") continue
          const b = buffersFor(gl, mesh, world, style)
          if (!b) continue
          gl.bindBuffer(gl.ARRAY_BUFFER, b.pos)
          gl.enableVertexAttribArray(0)
          gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
          if (amount > 0 && b.grain) {
            gl.bindBuffer(gl.ARRAY_BUFFER, b.grain)
            gl.enableVertexAttribArray(1)
            gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0)
          } else {
            gl.disableVertexAttribArray(1)
            gl.vertexAttrib1f(1, 1)
          }
          if (b.expanded && b.color) {
            gl.bindBuffer(gl.ARRAY_BUFFER, b.color)
            gl.enableVertexAttribArray(2)
            gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0)
          } else {
            gl.disableVertexAttribArray(2)
            gl.vertexAttrib1f(2, (mesh.color + 1) / 255)
          }
          if (b.uv) {
            gl.bindBuffer(gl.ARRAY_BUFFER, b.uv)
            gl.enableVertexAttribArray(3)
            gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 0, 0)
          } else {
            gl.disableVertexAttribArray(3)
            gl.vertexAttrib2f(3, 0, 0)
          }
          gl.uniform1f(uniforms.uHasUv, b.uv ? 1 : 0)
          gl.uniformMatrix4fv(uniforms.uModel, false, rasterModel(mesh, frame))
          if (mesh.solid) gl.enable(gl.CULL_FACE)
          else gl.disable(gl.CULL_FACE)
          if (b.expanded) gl.drawArrays(gl.TRIANGLES, 0, b.count)
          else if (b.idx) {
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.idx)
            gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_INT, 0)
          }
        }
      }
      if (mrt) {
        const gl2 = gl as WebGL2RenderingContext
        const n = cols * rows * 4
        if (pixels.length !== n) pixels = new Uint8Array(n)
        if (uvPixels.length !== n) uvPixels = new Uint8Array(n)
        gl2.readBuffer(gl2.COLOR_ATTACHMENT0)
        gl2.readPixels(0, 0, cols, rows, gl2.RGBA, gl2.UNSIGNED_BYTE, pixels)
        gl2.readBuffer(gl2.COLOR_ATTACHMENT1)
        gl2.readPixels(0, 0, cols, rows, gl2.RGBA, gl2.UNSIGNED_BYTE, uvPixels)
        gl2.bindFramebuffer(gl2.FRAMEBUFFER, null)
      } else pixels = handle.read(pixels)
      unpackRaster(pixels, mrt ? uvPixels : null, target, frame, world, view)
      return true
    },
    dispose() {
      // Its own context goes whole; on one it shares, what it made goes
      // while that context lives on (gone with it once it is lost).
      if (handle && handle !== shared) handle.dispose()
      else if (handle && !handle.lost()) {
        const gl = handle.gl
        if (program) gl.deleteProgram(program)
        if (fbo) gl.deleteFramebuffer(fbo)
        if (fboDepth) gl.deleteRenderbuffer(fboDepth)
        for (const tex of fboTex) if (tex) gl.deleteTexture(tex)
      }
      buffers = new WeakMap()
      fbo = null
      fboDepth = null
      fboTex = []
      program = null
      handle = null
    },
  }
}

export type MaterialInputs = {
  time: number
  color: Rgb
  seed: number
  /** `iChannel0..3`: kit surfaces (pulled at `moment`), canvases, images or videos. */
  channels?: ChannelInput[]
  /** The directed moment (ms) the channels are pulled at; null free-running. */
  moment?: number | null
}

export type WorldMaterial = {
  /** Run `source` over the target; the RGBA readback (rows bottom-up) for
   * `paintMaterial`, or null when WebGL is missing or the shader failed. */
  shade: (
    source: string,
    target: WorldTarget,
    world: World,
    view: WorldView,
    inputs: MaterialInputs,
  ) => Uint8Array | null
  problem: () => string
  dispose: () => void
}

/** A GLSL material pass over a finished WorldTarget (see `wrapMaterial`):
 * the target packed into one texture, the palette into another, the uv map
 * into a third, the channels after them, a fullscreen triangle, a readback.
 * Shares the component's context. */
export function createWorldMaterial(shared?: GlHandle): WorldMaterial {
  let handle: GlHandle | null | undefined = shared
  let program: WebGLProgram | null = null
  let compiled: string | null = null
  let problem = ""
  let quad: WebGLBuffer | null = null
  let targetTex: WebGLTexture | null = null
  let paletteTex: WebGLTexture | null = null
  let uvTex: WebGLTexture | null = null
  let channels: Channels | null = null
  let packed: Uint8Array = new Uint8Array(0)
  let packedUv: Uint8Array = new Uint8Array(0)
  // their rows bottom-up, as uploaded (`uploadRows`)
  let flipped: Uint8Array | undefined
  let flippedUv: Uint8Array | undefined
  let pixels: Uint8Array = new Uint8Array(0)
  const palette = new Uint8Array(256 * 4)
  const uniforms: Record<string, WebGLUniformLocation | null> = {}
  let generation = 0

  const texture = (gl: Gl): WebGLTexture | null => {
    const t = gl.createTexture()
    if (!t) return null
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }

  const setup = (source: string): Gl | null => {
    if (handle === undefined) {
      handle = createGl()
      if (!handle) problem = "WebGL is not available"
    }
    if (!handle || handle.lost()) return null
    const gl = handle.gl
    // A restored context holds none of what was made before.
    if (generation !== handle.generation()) {
      generation = handle.generation()
      program = null
      compiled = null
      quad = null
      targetTex = null
      paletteTex = null
      uvTex = null
      channels = null
    }
    if (compiled !== source) {
      if (program) gl.deleteProgram(program)
      program = null
      compiled = source
      const built = wrapMaterial(source, handle.webgl2)
      const p = buildProgram(gl, built.vertex, built.fragment, ["p"])
      if (typeof p === "string") {
        problem = p
        return null
      }
      program = p
      problem = ""
      for (const name of [
        "dk_target",
        "dk_palette",
        "dk_uvmap",
        "iResolution",
        "iTime",
        "iColor",
        "iSeed",
        "iChannel0",
        "iChannel1",
        "iChannel2",
        "iChannel3",
        "iChannelResolution",
        "iChannelTime",
      ])
        uniforms[name] = gl.getUniformLocation(p, name)
      quad = quad ?? gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      targetTex = targetTex ?? texture(gl)
      paletteTex = paletteTex ?? texture(gl)
      uvTex = uvTex ?? texture(gl)
    }
    return program ? gl : null
  }

  return {
    problem: () => problem,
    shade(source, target, world, view, inputs) {
      const gl = setup(source)
      if (!gl || !handle || !program) return null
      const cols = target.width
      const rows = target.height
      handle.size(cols, rows)
      packed = packTarget(target, world, view, packed)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, targetTex)
      flipped = uploadRows(gl, cols, rows, packed, flipped)
      palette.fill(0)
      world.palette.forEach((c, i) => {
        if (i < 256) palette.set([c[0], c[1], c[2], 255], i * 4)
      })
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, paletteTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, palette)
      packedUv = packUv(target, packedUv)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, uvTex)
      flippedUv = uploadRows(gl, cols, rows, packedUv, flippedUv)
      channels = channels ?? createChannels(handle)
      const bound = channels.upload(inputs.channels, 3, inputs.time, inputs.moment ?? null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.disable(gl.DEPTH_TEST)
      gl.disable(gl.CULL_FACE)
      gl.disable(gl.BLEND)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      gl.disableVertexAttribArray(1)
      gl.disableVertexAttribArray(2)
      gl.disableVertexAttribArray(3)
      gl.uniform1i(uniforms.dk_target, 0)
      gl.uniform1i(uniforms.dk_palette, 1)
      gl.uniform1i(uniforms.dk_uvmap, 2)
      for (let i = 0; i < 4; i++) gl.uniform1i(uniforms[`iChannel${i}`], 3 + i)
      if (uniforms.iChannelResolution) gl.uniform3fv(uniforms.iChannelResolution, bound.res)
      if (uniforms.iChannelTime) gl.uniform1fv(uniforms.iChannelTime, bound.times)
      gl.uniform3f(uniforms.iResolution, cols, rows, 1)
      gl.uniform1f(uniforms.iTime, inputs.time)
      gl.uniform3f(uniforms.iColor, inputs.color[0] / 255, inputs.color[1] / 255, inputs.color[2] / 255)
      gl.uniform1f(uniforms.iSeed, inputs.seed)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      pixels = handle.read(pixels)
      return pixels
    },
    dispose() {
      // Its own context goes whole; on one it shares, what it made goes
      // while that context lives on (gone with it once it is lost).
      if (handle && handle !== shared) handle.dispose()
      else if (handle && !handle.lost()) {
        if (program) handle.gl.deleteProgram(program)
        if (targetTex) handle.gl.deleteTexture(targetTex)
        if (paletteTex) handle.gl.deleteTexture(paletteTex)
        if (uvTex) handle.gl.deleteTexture(uvTex)
        channels?.dispose()
        if (quad) handle.gl.deleteBuffer(quad)
      }
      program = null
      compiled = null
      quad = null
      targetTex = null
      paletteTex = null
      uvTex = null
      channels = null
      handle = null
    },
  }
}

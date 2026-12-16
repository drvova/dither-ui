// DitherShader's work, framework-free: where its GLSL comes from (inline,
// the seed's sample, or a fetched file), and the GPU half that compiles it
// in an offscreen WebGL context at the cell resolution, draws it at the kit
// clock's time with its channels bound, reads it back and dithers it into
// the surface's raster. A component hands it getters into its props and
// state, read at the moment a paint reads them.

import { directedTime, isDirected } from "./clock"
import {
  type ChannelInput,
  type Channels,
  createChannels,
  createGl,
  dropProgram,
  finishProgram,
  type GlHandle,
  type PendingProgram,
  programReady,
  startProgram,
} from "./gl"
import { clamp01, fillOf, type PixelColor } from "./pixel"
import type { RasterBuffer } from "./raster"
import { sampleShader, SHADER_UNIFORMS, wrapShader } from "./shader"
import { latestEntry } from "./visibility"
import { ditherShaderPixels, type ShaderDither } from "./wasm"

/** Where a shader stands: drawing, its file on the way, a problem, or no WebGL. */
export type ShaderStatus = "ready" | "loading" | "error" | "unsupported"

/** What a shader says over itself for its status, "" when nothing. */
export function shaderNote(status: ShaderStatus, problem: string): string {
  return status === "loading"
    ? "loading shader"
    : status === "unsupported"
      ? "WebGL is not available"
      : status === "error"
        ? problem
        : ""
}

/** A shader's state as its pass and loader set it: the component keeps it. */
export type ShaderState = {
  status(): ShaderStatus
  /** Sets the status, and the problem when one is given. */
  say(status: ShaderStatus, problem?: string): void
  code(): string
  setCode(code: string): void
}

/** Where the GLSL comes from. */
export type ShaderSource = { source: string; src: string; seed: number | undefined }

/** Takes a shader's GLSL from its props: inline or the sample at once, a
 * file fetched (a new load aborts the one before). */
export function createShaderLoader(state: ShaderState) {
  let ctl: AbortController | null = null

  /** The source that needs no fetch (inline, or the sample); false when it
   * has to be fetched. */
  function inline(from: ShaderSource): boolean {
    if (from.source) {
      state.setCode(from.source)
      return true
    }
    if (!from.src) {
      state.setCode(sampleShader(from.seed ?? 0))
      return true
    }
    return false
  }

  function load(from: ShaderSource): void {
    ctl?.abort()
    ctl = null
    if (inline(from)) return
    if (typeof fetch !== "function") {
      state.say("error", "could not load the shader")
      return
    }
    const c = new AbortController()
    ctl = c
    state.say("loading")
    fetch(from.src, { signal: c.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status))
        return r.text()
      })
      .then((text) => {
        if (c.signal.aborted) return
        state.say("ready")
        state.setCode(text)
      })
      .catch(() => {
        if (c.signal.aborted) return
        state.say("error", "could not load the shader")
        state.setCode("")
      })
  }

  return { inline, load, stop: () => ctl?.abort() }
}

/** What a paint reads of the shader's props, each when it reads it. */
export type ShaderInputs = {
  paused(): boolean
  speed(): number
  channels(): ChannelInput[] | undefined
  color(): PixelColor
  seed(): number | undefined
  dither(): ShaderDither
  interactive(): boolean
}

/** The GPU half: one WebGL context, made when first asked (a paint, or the
 * warm-up as the shader nears the screen), lost whole on `dispose`. */
export function createShaderPass(state: ShaderState, inputs: ShaderInputs) {
  let handle: GlHandle | null | undefined
  let program: WebGLProgram | null = null
  let pending: PendingProgram | null = null
  let compiled: string | null = null
  let locations: Partial<Record<(typeof SHADER_UNIFORMS)[number], WebGLUniformLocation | null>> = {}
  let channelSet: Channels | null = null
  let pixels: Uint8Array = new Uint8Array(0)
  let generation = 0
  const mouse = { x: 0, y: 0, cx: 0, cy: 0, down: false }

  /** The handle while it draws, its objects made again after a restore
   * (a restored context holds none of what was made before). */
  function live(): GlHandle | null {
    if (handle === undefined) handle = createGl()
    if (!handle || handle.lost()) return null
    if (generation !== handle.generation()) {
      generation = handle.generation()
      program = null
      pending = null
      compiled = null
      locations = {}
      channelSet = null
    }
    return handle
  }

  /** Hand the program for `source` to the driver, collected by `settle`
   * once it is ready (so compiling never holds the page), or the error note. */
  function compile(h: GlHandle, source: string): void {
    const gl = h.gl
    if (program) gl.deleteProgram(program)
    if (pending) dropProgram(gl, pending)
    program = null
    pending = null
    locations = {}
    compiled = source
    const built = wrapShader(source, h.webgl2)
    if (built.version === 2 && !h.webgl2) {
      state.say("error", "this shader needs WebGL2")
      return
    }
    const started = startProgram(gl, built.vertex, built.fragment, ["p"])
    if (typeof started === "string") {
      state.say("error", started)
      return
    }
    pending = started
  }

  /** Collect the started program; sets `program` or the error note. */
  function settle(h: GlHandle, started: PendingProgram): void {
    const gl = h.gl
    pending = null
    const p = finishProgram(gl, started)
    if (typeof p === "string") {
      state.say("error", p)
      return
    }
    program = p
    for (const name of SHADER_UNIFORMS) locations[name] = gl.getUniformLocation(p, name)
    state.say("ready", "")
    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.useProgram(p)
    for (let i = 0; i < 4; i++) {
      const loc = locations[`iChannel${i}` as "iChannel0"]
      if (loc) gl.uniform1i(loc, i)
    }
  }

  /** The surface's paint: the shader at `clock`, dithered into `buffer`. */
  function draw(buffer: RasterBuffer, clock: number, dt: number): void {
    const glh = live()
    if (!glh) {
      buffer.data.fill(0)
      if (state.status() === "ready") state.say("unsupported")
      return
    }
    const code = state.code()
    if (!code) {
      buffer.data.fill(0)
      return
    }
    if (compiled !== code) compile(glh, code)
    // Still compiling: a running shader holds its raster and asks again next
    // frame; a frame that must be exact (paused, directed) waits for it.
    if (pending) {
      if (!inputs.paused() && !isDirected() && !programReady(glh.gl, pending)) return
      settle(glh, pending)
    }
    if (!program) {
      buffer.data.fill(0)
      return
    }
    const gl = glh.gl
    const w = buffer.width
    const h = buffer.height
    glh.size(w, h)
    gl.useProgram(program)
    const t = clock * inputs.speed()
    const u = locations
    const channels = inputs.channels()
    if (channels?.length) {
      channelSet = channelSet ?? createChannels(glh)
      const bound = channelSet.upload(channels, 0, t, directedTime())
      if (u.iChannelResolution) gl.uniform3fv(u.iChannelResolution, bound.res)
      if (u.iChannelTime) gl.uniform1fv(u.iChannelTime, bound.times)
    }
    const now = new Date()
    const [cr, cg, cb] = fillOf(inputs.color())
    if (u.iResolution) gl.uniform3f(u.iResolution, w, h, 1)
    if (u.iTime) gl.uniform1f(u.iTime, t)
    if (u.iTimeDelta) gl.uniform1f(u.iTimeDelta, dt)
    if (u.iFrame) gl.uniform1i(u.iFrame, Math.round(t * 60))
    if (u.iMouse)
      gl.uniform4f(u.iMouse, mouse.x * w, mouse.y * h, mouse.down ? mouse.cx * w : 0, mouse.down ? mouse.cy * h : 0)
    if (u.iDate) gl.uniform4f(u.iDate, now.getFullYear(), now.getMonth(), now.getDate(), t)
    if (u.iColor) gl.uniform3f(u.iColor, cr / 255, cg / 255, cb / 255)
    if (u.iSeed) gl.uniform1f(u.iSeed, inputs.seed() ?? 0)
    if (u.resolution) gl.uniform2f(u.resolution, w, h)
    if (u.u_resolution) gl.uniform2f(u.u_resolution, w, h)
    if (u.time) gl.uniform1f(u.time, t)
    if (u.u_time) gl.uniform1f(u.u_time, t)
    if (u.mouse) gl.uniform2f(u.mouse, mouse.x, mouse.y)
    if (u.u_mouse) gl.uniform2f(u.u_mouse, mouse.x * w, mouse.y * h)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // Running, it reads back without waiting on the GPU (a paint behind,
    // never a stall); one frame that must be exact, a paused surface's last
    // or a directed moment, reads at once. Nothing back yet: the raster
    // holds the last.
    if (inputs.paused() || isDirected()) pixels = glh.read(pixels)
    else {
      const behind = glh.readBehind(pixels)
      if (!behind) return
      pixels = behind
    }
    ditherShaderPixels(pixels, buffer, inputs.dither())
  }

  /** The pointer over `box`, 0-1 across it, y up. */
  function pointer(box: Element | undefined, e: PointerEvent): void {
    const r = box?.getBoundingClientRect()
    if (!r || !r.width || !r.height) return
    mouse.x = clamp01((e.clientX - r.left) / r.width)
    mouse.y = clamp01(1 - (e.clientY - r.top) / r.height)
  }

  /** A press on `box`: iMouse's click, the pointer held to it. */
  function press(box: Element | undefined, e: PointerEvent): void {
    if (!inputs.interactive() || e.button !== 0) return
    pointer(box, e)
    mouse.down = true
    mouse.cx = mouse.x
    mouse.cy = mouse.y
    box?.setPointerCapture?.(e.pointerId)
  }

  function move(box: Element | undefined, e: PointerEvent): void {
    if (inputs.interactive()) pointer(box, e)
  }

  function release(): void {
    mouse.down = false
  }

  /** The GPU half's first cost, the context and the program, started ahead. */
  function warm(): void {
    const h = live()
    const code = state.code()
    if (h && code && compiled !== code) compile(h, code)
  }

  // Warmed as the shader nears the screen, at idle: making the context and
  // compiling the program were most of its first frame, a stall just as it
  // came into view; now that frame only draws. Never for one far off, so a
  // page of shaders holds no contexts it never shows.
  let near: IntersectionObserver | null = null
  let idle = 0

  /** Warms the pass at idle once `el` nears the screen. */
  function watch(el: Element | undefined): void {
    if (!el || typeof IntersectionObserver === "undefined") return
    near = new IntersectionObserver(
      (entries) => {
        const entry = latestEntry(entries)
        if (!entry?.isIntersecting) return
        near?.disconnect()
        near = null
        idle =
          typeof requestIdleCallback === "function"
            ? requestIdleCallback(warm, { timeout: 1000 })
            : window.setTimeout(warm, 200)
      },
      { rootMargin: "100% 0px" },
    )
    near.observe(el)
  }

  function dispose(): void {
    near?.disconnect()
    if (idle) {
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle)
      else clearTimeout(idle)
    }
    // Losing the context frees all it holds (see `GlHandle.dispose`).
    handle?.dispose()
    handle = null
    program = null
    pending = null
    channelSet = null
  }

  return { draw, press, move, release, watch, dispose }
}

/** The dither a shader's props ask for, with the print screen's `matrix`. */
export function shaderDither(
  matrix: number[][],
  o: { dither: number; levels: number; mono: boolean; color: PixelColor; shade: number; colors?: PixelColor[] },
): ShaderDither {
  return {
    matrix,
    dither: clamp01(o.dither),
    levels: Math.max(2, Math.round(o.levels)),
    mono: o.mono ? fillOf(o.color) : null,
    shade: clamp01(o.shade),
    palette: o.colors && o.colors.length >= 2 ? o.colors.map(fillOf) : null,
  }
}

<!-- A size query container in JS and CSS at once: it measures its content
  box, resolves the bucket of `scale` that width falls in, hands both to its
  children, and is a native `container-type: inline-size` container named
  `name` with `--cq-w`, `--cq-h` and `--cq-i` set, so children's own
  `@container` rules work without any of this JS. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { CONTAINER_SCALE, quantize, resolveCq } from "@dither-ui/kit/engine/containers.ts"
  import { watchSize } from "@dither-ui/kit/engine/size-watch.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ContainerScope, DitherContainerProps } from "./props"
  import "@dither-ui/kit/engine/DitherContainer.css"

  let {
    scale = CONTAINER_SCALE,
    step = 0,
    name = "dither",
    as = "div",
    class: className,
    children,
  }: DitherContainerProps = $props()

  let root: HTMLElement | undefined = $state()
  /** 0 until the first observation: the honest pre-measure size. */
  let width = $state(0)
  let height = $state(0)

  function update(w: number, h: number): void {
    const nw = Math.max(0, Math.round(w))
    const nh = Math.max(0, Math.round(h))
    if (width !== nw) width = nw
    if (height !== nh) height = nh
  }

  const resolved = $derived(resolveCq(width, scale))
  /** What children receive: the resolution plus the measured content box. */
  const scope: ContainerScope = {
    get size() {
      return resolved.size
    },
    get index() {
      return resolved.index
    },
    get matches() {
      return resolved.matches
    },
    get width() {
      return width
    },
    get height() {
      return height
    },
  }

  onMount(() => {
    const node = root
    if (!node) return
    // contentRect = the content box, i.e. exactly what `@container`
    // measures, and transform-proof. Without a ResizeObserver the state
    // simply stays at the 0-size bucket. A new bucket lays the children out
    // again, and with them this box: applied on the frame after the report
    // (`watchSize`), never inside it.
    const size = watchSize(node, (entry) => {
      if (entry) update(entry.contentRect.width, entry.contentRect.height)
      else update(node.clientWidth, node.clientHeight)
    })
    // First-paint guard: if nothing reported (silent observer), read the box
    // once, but never overwrite a real observation with the zero read.
    const fallback = window.setTimeout(() => {
      if (!width && !size.reported()) update(node.clientWidth, node.clientHeight)
    }, 0)
    return () => {
      if (fallback) clearTimeout(fallback)
      size.stop()
    }
  })
</script>

<svelte:element
  this={as}
  bind:this={root}
  class={cn("dither-container", className)}
  data-cq={resolved.size ?? undefined}
  style:container-type="inline-size"
  style:container-name={name}
  style:--cq-w={String(step > 0 ? quantize(width, step) : width)}
  style:--cq-h={String(step > 0 ? quantize(height, step) : height)}
  style:--cq-i={String(resolved.index)}
>{@render children?.(scope)}</svelte:element>

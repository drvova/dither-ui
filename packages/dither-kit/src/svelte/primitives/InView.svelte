<!-- The IntersectionObserver primitive, named for what it does: scoped
  visibility. `once` (default) latches after the first enter, the
  lazy-reveal shape. Without IntersectionObserver the children render as
  always-in-view, so degraded engines see content instead of an empty box. -->
<script lang="ts">
  import { onMount } from "svelte"
  import type { InViewProps } from "./props"

  let { rootMargin = "200px", threshold = 0, once = true, onEnter, onLeave, children }: InViewProps = $props()

  let root: HTMLDivElement | undefined
  let inView = $state(typeof IntersectionObserver === "undefined")
  let io: IntersectionObserver | null = null
  let done = false

  function connect() {
    if (inView || typeof IntersectionObserver === "undefined" || !root) return
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            inView = true
            onEnter?.()
            if (once) {
              io?.disconnect()
              io = null
              done = true
            }
          } else if (!once && !done) {
            inView = false
            onLeave?.()
          }
        }
      },
      { rootMargin, threshold },
    )
    io.observe(root)
  }

  onMount(() => {
    connect()
    return () => {
      io?.disconnect()
      io = null
    }
  })

  const scope = {
    get inView() {
      return inView
    },
  }
</script>

<div bind:this={root}>{@render children?.(scope)}</div>

<!-- Swipe deck: a flick or a far swipe of the top card sends it flying the
  way it went and the stack rises beneath, both CSS transitions
  (`CardStack.css`) on the reorder role (`--ease-reorder`, the cards
  changing places); the card never follows the finger. Cycles forever.
  Reduced motion swaps instantly. -->
<script lang="ts" generics="T">
  import { pushSample, swipeAway, type VelocitySample } from "@dither-ui/kit/engine/gesture.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CardStackProps } from "./props"
  import "@dither-ui/kit/engine/CardStack.css"

  let { items, depth = 2, class: className, children, onAdvance }: CardStackProps<T> = $props()

  let index = $state(0)
  /** The way the top card flies, while it does. */
  let flying = $state<"left" | "right" | null>(null)
  let pointerId = -1
  let startX = 0
  let samples: VelocitySample[] = []
  let el: HTMLDivElement | undefined

  const order = $derived.by(() => {
    const n = items.length
    if (!n) return []
    return Array.from({ length: Math.min(depth + 1, n) }, (_, d) => (index + d) % n)
  })

  function down(e: PointerEvent & { currentTarget: EventTarget & HTMLElement }) {
    if (flying || items.length < 2) return
    pointerId = e.pointerId
    startX = e.clientX
    samples = [{ t: e.timeStamp, p: e.clientX }]
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (e.pointerId !== pointerId) return
    pushSample(samples, e.timeStamp, e.clientX)
  }
  /** Let go: where the swipe would carry the card decides whether it flies. */
  function up(e: PointerEvent) {
    if (e.pointerId !== pointerId) return
    pointerId = -1
    const w = el?.offsetWidth ?? 300
    const way = swipeAway(e.clientX - startX, samples, w)
    if (!way) return
    if (pixelPrefersReducedMotion()) return advance()
    flying = way
  }
  function advance() {
    index = (index + 1) % items.length
    flying = null
    onAdvance?.(index)
  }
  /** The flight ends where the card is gone: the next one is on top. */
  function landed(e: TransitionEvent) {
    if (flying && e.target === e.currentTarget && e.propertyName === "transform") advance()
  }

  const cardTransform = (d: number) => (d === 0 ? undefined : `translateY(${d * 9}px) scale(${1 - d * 0.05})`)
</script>

<div bind:this={el} class={cn("relative isolate select-none", className)}>{#each order as itemIndex, d (itemIndex)}<div
      class={cn(
        "dk-card absolute inset-0 transition-transform ease-[var(--ease-reorder)] duration-[var(--duration-reorder)] motion-reduce:transition-none",
        d === 0 ? "cursor-grab touch-pan-y active:cursor-grabbing" : "pointer-events-none",
      )}
      style:transform={cardTransform(d)}
      style:z-index={10 - d}
      style:opacity={d === 0 ? undefined : 1 - d * 0.25}
      data-fly={d === 0 ? (flying ?? undefined) : undefined}
      ontransitionend={landed}
      aria-hidden={d !== 0}
      role={d === 0 ? "group" : undefined}
      aria-roledescription={d === 0 ? "swipeable card" : undefined}
      aria-label={d === 0 ? `Card ${itemIndex + 1} of ${items.length}` : undefined}
      onpointerdown={(e) => d === 0 && down(e)}
      onpointermove={(e) => d === 0 && move(e)}
      onpointerup={(e) => d === 0 && up(e)}
      onpointercancel={(e) => d === 0 && up(e)}
    >{#if children}{@render children({
          get item() {
            return items[itemIndex]
          },
          index: itemIndex,
          get top() {
            return d === 0
          },
        })}{:else}<div
          class="grid h-full w-full place-items-center rounded-lg border border-border/60 bg-card/80 font-mono text-[13px] text-foreground"
        >{String(items[itemIndex])}</div>{/if}</div>{/each}</div>

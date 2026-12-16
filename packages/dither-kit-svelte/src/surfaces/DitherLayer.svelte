<!-- One layer of a stage: its keyframes sampled at the stage's moment,
  written as a CSS transform that keeps the keyframes' units (the browser
  measures the container), and handed to the snippet as px against the
  measured box for painters. Any content — a kit canvas surface, an SVG,
  text — rides it. -->
<script lang="ts" module>
  import type { Keyframe } from "@dither-ui/kit/engine/keyframes.ts"

  const NONE = { width: 0, height: 0 }
  const NO_KEYS: Keyframe[] = []
</script>

<script lang="ts">
  import { getContext } from "svelte"
  import { compileTrack, layerStyle, resolveSample, sampleKeyframes } from "@dither-ui/kit/engine/keyframes.ts"
  import { styleText } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { STAGE } from "./context"
  import type { DitherLayerProps, LayerSlot, StageContext } from "./props"
  import "@dither-ui/kit/engine/DitherLayer.css"

  let {
    keyframes = NO_KEYS,
    duration,
    delay = 0,
    loop = 1,
    yoyo = false,
    easing,
    origin = "50% 50%",
    as = "div",
    class: className,
    children,
  }: DitherLayerProps = $props()

  const stage = getContext<StageContext | undefined>(STAGE)
  const time = $derived(stage?.reduced() ? Infinity : (stage?.time() ?? 0))
  const box = $derived(stage?.box() ?? NONE)
  const track = $derived(compileTrack({ keyframes, duration, delay, loop, yoyo, easing }))
  const sample = $derived(sampleKeyframes(track, time))
  const resolved = $derived(resolveSample(sample, box))
  const style = $derived(styleText(layerStyle(sample, resolved, origin)))
  const slotProps = $derived<LayerSlot>({
    ...resolved,
    progress: sample.progress,
    cycle: sample.cycle,
    time: Number.isFinite(time) ? time : 0,
    width: box.width,
    height: box.height,
  })
  // The slot as one standing object over the moment's values.
  const scope = new Proxy({} as LayerSlot, {
    get: (_, key) => (typeof key === "string" ? slotProps[key] : undefined),
    has: (_, key) => typeof key === "string" && key in slotProps,
    ownKeys: () => Reflect.ownKeys(slotProps),
    getOwnPropertyDescriptor: (_, key) =>
      typeof key === "string" && key in slotProps
        ? { value: slotProps[key], enumerable: true, configurable: true }
        : undefined,
  })
</script>

<svelte:element this={as} class={cn("dither-layer", className)} {style} data-layer={sample.state}>
  {@render children?.(scope)}
</svelte:element>

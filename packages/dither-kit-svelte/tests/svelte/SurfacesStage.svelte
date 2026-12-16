<!-- A stage showing its moment, with one layer showing its slot, for the
  specs. -->
<script lang="ts">
  import type { Keyframe } from "@dither-ui/kit/engine/keyframes.ts"
  import DitherLayer from "../../src/surfaces/DitherLayer.svelte"
  import DitherStage from "../../src/surfaces/DitherStage.svelte"
  import type { DitherStageProps } from "../../src/surfaces/props"

  let { keyframes, ...rest }: DitherStageProps & { keyframes: Keyframe[] } = $props()
</script>

<DitherStage {...rest}
  >{#snippet children(s)}<span>{s.time.toFixed(2)}</span><DitherLayer {keyframes} duration={2}
      >{#snippet children(l)}<b>{l.x}</b>{/snippet}</DitherLayer
    >{/snippet}</DitherStage
>

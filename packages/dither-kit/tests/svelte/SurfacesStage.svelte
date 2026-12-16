<!-- A stage showing its moment, with one layer showing its slot, for the
  specs. -->
<script lang="ts">
  import type { Keyframe } from "../../src/engine/keyframes.ts"
  import DitherLayer from "../../src/svelte/surfaces/DitherLayer.svelte"
  import DitherStage from "../../src/svelte/surfaces/DitherStage.svelte"
  import type { DitherStageProps } from "../../src/svelte/surfaces/props"

  let { keyframes, ...rest }: DitherStageProps & { keyframes: Keyframe[] } = $props()
</script>

<DitherStage {...rest}
  >{#snippet children(s)}<span>{s.time.toFixed(2)}</span><DitherLayer {keyframes} duration={2}
      >{#snippet children(l)}<b>{l.x}</b>{/snippet}</DitherLayer
    >{/snippet}</DitherStage
>

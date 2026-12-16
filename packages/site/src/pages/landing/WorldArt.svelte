<!-- The bento's model card art: the kit's seeded probe (`sampleWorld`, a new
  model a new seed) on the picked ramp, turning slowly while it plays. A
  part of its own (`parts.ts`): the world engine comes as the card nears. -->
<script lang="ts">
  import { DitherWorld } from "@dither-ui/kit"
  import { sampleWorld } from "@dither-ui/kit/engine/world.ts"

  let { model, colors, playing }: { model: number; colors: string[]; playing: boolean } = $props()
</script>

<DitherWorld
  source={sampleWorld(model)}
  {colors}
  autoRotate={playing ? 14 : 0}
  grain={0.4}
  frameRate={12}
  label={`A seeded 3D probe, model ${model}, turning slowly through the kit's Bayer cells`}
  class="h-full w-full"
/>

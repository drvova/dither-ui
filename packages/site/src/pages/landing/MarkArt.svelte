<!-- The hero console's model: the brand's mark as lit blocks (`build.ts`,
  the build's own metal), turning by itself only while `turning`, then under
  the reader's hand (a drag, or the arrow keys with it focused). A part of
  its own (`parts.ts`): the world engine comes when the model is asked for. -->
<script lang="ts" module>
  import { markModel, METAL } from "./build"

  const MODEL = markModel()
</script>

<script lang="ts">
  import { DitherWorld } from "@dither-ui/kit"

  let { turning }: { turning: boolean } = $props()
</script>

<DitherWorld
  source={MODEL}
  colors={METAL}
  autoRotate={turning ? 24 : 0}
  yaw={-24}
  pitch={16}
  grain={0.4}
  frameRate={12}
  label="The brand's diamond as a lit 3D model, dithered cell by cell; drag it or use the arrow keys to turn it"
  class="h-full w-full"
/>

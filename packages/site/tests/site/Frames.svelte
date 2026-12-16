<!-- The frames on a canvas, as the Studio draws them. -->
<script lang="ts">
  import { editor } from "@/entities/editor/model/store.svelte"
  import Artboard from "@/widgets/canvas/Artboard.svelte"
</script>

{#each editor.artboards as artboard (artboard.id)}
  <Artboard {artboard} />
{/each}

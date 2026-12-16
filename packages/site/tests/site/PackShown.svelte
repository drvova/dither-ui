<!-- A docs pack as the page stands it, each of its sections shown in turn:
  a section that waits to be opened (`defer`) renders its cards too. -->
<script lang="ts">
  import { flushSync, onMount, type Component } from "svelte"
  import { provideShownSection } from "@/pages/docs/context"

  let { pack: Pack, ids }: { pack: Component; ids: readonly string[] } = $props()

  let shown = $state("")
  provideShownSection(() => shown)
  onMount(() => {
    for (const id of ids) {
      shown = id
      flushSync()
    }
  })
</script>

<Pack />

<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { THREADS, type ThreadsProps } from "./threads"

  let props: Classed<ThreadsProps> = $props()
</script>

<Background spec={THREADS} {props} />

<!--
  A run's component inside an error boundary: what it throws while it sets
  up or renders shows here, in the preview, instead of taking the docs page
  down with it.
-->
<script lang="ts">
  import type { RunViewProps } from "./props"

  let { component: Run }: RunViewProps = $props()
</script>

<svelte:boundary
  ><Run />{#snippet failed(e)}<p role="alert" class="m-0 font-mono text-[12px] text-muted-foreground">
      <span class="text-foreground">The run stopped.</span>
      {e instanceof Error ? `${e.name}: ${e.message}` : String(e)}
    </p>{/snippet}</svelte:boundary
>

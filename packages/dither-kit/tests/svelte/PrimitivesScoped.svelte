<!-- A component whose children take a scope, for the specs: its children a
  span reading the `show` members of the scope, as the recorded reference's did. -->
<script lang="ts">
  import type { Component } from "svelte"

  let {
    of: Of,
    show,
    ...rest
  }: { of: Component<Record<string, unknown>>; show: string[]; [key: string]: unknown } = $props()
</script>

<Of {...rest}>
  {#snippet children(scope: Record<string, unknown>)}
    <span>{show.map((k) => `${k}:${scope[k]}`).join(" ")}</span>
  {/snippet}
</Of>

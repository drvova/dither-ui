<!-- Two of one part in one tree, for the specs. -->
<script lang="ts">
  import type { Component } from "svelte"

  let { of: Of }: { of: Component } = $props()
</script>

<Of /><Of />

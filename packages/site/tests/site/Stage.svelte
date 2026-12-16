<script lang="ts">
  // Parts side by side, as a spec renders them: beside a few fields of the
  // page's own when `fields`, under a reel's pool of frames when `pool`.
  import type { Component } from "svelte"
  import type { Artboard } from "@/entities/artboard"
  import { provideReelPool } from "@/widgets/frame-renderer/pool"

  let {
    parts,
    pool,
    fields = false,
  }: {
    parts: { is: Component<any>; props: Record<string, unknown> }[]
    pool?: () => Artboard[]
    fields?: boolean
  } = $props()
  // svelte-ignore state_referenced_locally
  if (pool) provideReelPool(pool)
</script>

{#if fields}
  <select aria-label="kind">
    <option>area</option>
    <option>bar</option>
  </select>
  <input aria-label="name" />
  <button>key</button>
{/if}
{#each parts as part, i (i)}
  <part.is {...part.props} />
{/each}

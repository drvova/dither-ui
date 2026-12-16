<!-- The theme as a page holds it, for the specs: its `theme-color` the
  page's ground, a key that turns it, the theme handed to `expose`. -->
<script lang="ts">
  import { untrack } from "svelte"
  import { useTheme } from "@/shared/lib/useTheme.svelte"

  let { expose, tint = false }: { expose: (theme: ReturnType<typeof useTheme>) => void; tint?: boolean } = $props()
  const theme = useTheme()
  untrack(() => expose(theme))
</script>

<svelte:head
  >{#if tint}<meta name="theme-color" content={theme.ground ?? "#08090b"} />{/if}</svelte:head
><button type="button" onclick={() => theme.turn()}>turn</button>

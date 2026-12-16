<!-- Prints everything inside it through one screen: every pixel surface and
  chart below it reads its threshold matrix from here, so a line, hatch, dot
  or cross screen replaces the Bayer pattern without a prop on each. -->
<script lang="ts">
  import { provideScreen, type DitherScreenProps } from "./runtime/screen.svelte"

  let { screen = "diagonal", children }: DitherScreenProps = $props()
  provideScreen(() => screen)
</script>

{@render children?.()}

<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LETTER_GLITCH, type LetterGlitchProps } from "./letter-glitch"

  let props: Classed<LetterGlitchProps> = $props()
</script>

<Background spec={LETTER_GLITCH} {props} />

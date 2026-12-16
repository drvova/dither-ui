<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { EVIL_EYE, type EvilEyeProps } from "./evil-eye"

  let props: Classed<EvilEyeProps> = $props()
</script>

<Background spec={EVIL_EYE} {props} />

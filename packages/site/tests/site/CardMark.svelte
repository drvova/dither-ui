<!-- A docs card standing as a mark of the example it is given, the way the
  page gives it (its pickers at their first state), and nothing else: the
  docs render whole and cheap, and every card's example is read where it
  stands. -->
<script lang="ts">
  import type { DemoCardProps } from "@/pages/docs/props"
  import { CARD_CODES } from "./card-codes"

  let { code }: DemoCardProps = $props()

  // svelte-ignore state_referenced_locally
  const at = CARD_CODES.push(code) - 1
</script>

<i data-example={at}></i>

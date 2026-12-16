<!-- A drawer opened inside a drawer, inside an app's indent, for the specs:
  what a reader writes. -->
<script lang="ts">
  import DitherDrawer from "../../src/svelte/overlays/DitherDrawer.svelte"
  import DitherDrawerIndent from "../../src/svelte/overlays/DitherDrawerIndent.svelte"

  let { outer = false, inner = false }: { outer?: boolean; inner?: boolean } = $props()
</script>

<DitherDrawerIndent class="app"
  ><DitherDrawer open={outer} title="Outer"><DitherDrawer open={inner} title="Inner" side="left" /></DitherDrawer
  ></DitherDrawerIndent
>

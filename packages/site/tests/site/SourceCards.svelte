<!-- Docs cards the way a pack stands them: two in a section, under its add
  line (`section`); a section with none (`empty`); two in a family whose
  demos bleed, the second set back in (`bleed`). -->
<script lang="ts">
  import { provideDemoFit } from "@/pages/docs/context"
  import DemoCard from "@/pages/docs/DemoCard.svelte"
  import DocSection from "@/pages/docs/DocSection.svelte"

  let { mode, code }: { mode: "section" | "empty" | "bleed"; code: string } = $props()

  // a family's fit is set once, as its pack sets it
  // svelte-ignore state_referenced_locally
  if (mode === "bleed") provideDemoFit("bleed")
</script>

{#if mode === "section"}<DocSection id="button"
    ><DemoCard {code} /><DemoCard code={"<DitherButton>Go</DitherButton>\n<DitherSwitch />"} /></DocSection
  >{:else if mode === "empty"}<DocSection id="button" />{:else}<DemoCard {code} /><DemoCard
    {code}
    fit="inset"
  />{/if}

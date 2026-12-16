<script module lang="ts">
  import { DitherTabPanel } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherTabPanel,
    title: "Tab panel",
    studio: { group: "structure", frame: { w: 340, h: 160 }, controls: { value: {} } },
  })
</script>

<script lang="ts">
  import { DitherTabs } from "@dither-kit"

  let tab = $state("One")
</script>

<DitherTabs modelValue={tab} onUpdateModelValue={(v) => (tab = v)} tabs={["One", "Two"]}
  ><DitherTabPanel value="One">Panel content</DitherTabPanel><DitherTabPanel value="Two"
    >The second panel</DitherTabPanel
  ></DitherTabs
>

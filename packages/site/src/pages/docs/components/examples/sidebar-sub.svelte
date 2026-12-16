<script module lang="ts">
  import { DitherSidebarSub } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSidebarSub,
    title: "Sidebar sub",
    studio: { group: "structure", frame: { w: 300, h: 280 }, controls: { label: {} } },
  })
</script>

<script lang="ts">
  import { DitherSidebar, DitherSidebarItem } from "@dither-kit"

  let open = $state(true)
</script>

<div class="flex h-72 overflow-hidden rounded-lg border">
  <DitherSidebar label="Project"
    ><DitherSidebarSub modelValue={open} onUpdateModelValue={(v) => (open = v)} label="Projects"
      ><DitherSidebarItem label="Prints" active /><DitherSidebarItem label="Zines" /></DitherSidebarSub
    ></DitherSidebar
  >
</div>

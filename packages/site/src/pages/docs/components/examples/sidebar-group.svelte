<script module lang="ts">
  import { DitherSidebarGroup } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSidebarGroup,
    title: "Sidebar group",
    studio: { group: "structure", frame: { w: 300, h: 260 }, controls: { label: {} } },
  })
</script>

<script lang="ts">
  import { DitherSidebar, DitherSidebarItem } from "@dither-kit"
</script>

<div class="flex h-64 overflow-hidden rounded-lg border">
  <DitherSidebar label="Project"
    ><DitherSidebarGroup label="Workspace"
      ><DitherSidebarItem label="Overview" active /><DitherSidebarItem label="Members" /></DitherSidebarGroup
    ><DitherSidebarGroup label="Library"><DitherSidebarItem label="Components" /></DitherSidebarGroup></DitherSidebar
  >
</div>

<script module lang="ts">
  import { DitherTransferList } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherTransferList,
    title: "Transfer list",
    studio: {
      group: "inputs",
      frame: { w: 420, h: 190 },
      controls: { sourceLabel: { demo: "Available" }, targetLabel: { demo: "Selected" }, disabled: {} },
      model: { prop: "value" },
    },
  })
</script>

<script lang="ts">
  const ALL_ROLES = ["admin", "editor", "viewer", "billing", "support"]
  let roles = $state(["admin"])
</script>

<DitherTransferList
  value={roles}
  onUpdateModelValue={(next) => (roles = next)}
  source={ALL_ROLES}
  sourceLabel="Roles"
  targetLabel="Assigned"
/>

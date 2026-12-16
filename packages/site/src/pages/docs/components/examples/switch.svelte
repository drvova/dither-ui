<script module lang="ts">
  import { DitherSwitch } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSwitch,
    title: "Switch",
    studio: {
      group: "inputs",
      frame: { w: 160, h: 80 },
      controls: { color: {}, label: { demo: "Notifications" }, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let bloom = $state(true)
</script>

<label class="flex items-center justify-between gap-4">
  <span class="text-[13px]">Bloom on hover</span>
  <DitherSwitch modelValue={bloom} onUpdateModelValue={(v) => (bloom = v)} label="Bloom on hover" color="blue" />
</label>

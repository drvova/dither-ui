<script module lang="ts">
  import { DitherMentionInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherMentionInput,
    title: "Mention input",
    studio: {
      group: "inputs",
      frame: { w: 340, h: 150 },
      controls: {
        options: { demo: ["dana", "darius", "sam"] },
        rows: { min: 2, max: 10 },
        placeholder: {},
        disabled: {},
      },
    },
  })
</script>

<script lang="ts">
  let body = $state("cc @da")
  const handles = ["dana", "darius", "daniela", "sam"]
  let notified = $state<string[]>([])
</script>

<DitherMentionInput
  modelValue={body}
  onUpdateModelValue={(v) => (body = v)}
  options={handles}
  rows={3}
  onMention={(handle) => (notified = [...notified, handle])}
/>

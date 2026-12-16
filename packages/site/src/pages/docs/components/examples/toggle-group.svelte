<script module lang="ts">
  import { DitherToggleGroup } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherToggleGroup,
    title: "Toggle group",
    studio: {
      group: "inputs",
      frame: { w: 300, h: 100 },
      model: { demo: "bold" },
      controls: { color: {}, type: {}, options: { kind: "list", demo: ["Bold", "Italic", "Underline"] } },
    },
  })
</script>

<script lang="ts">
  let align = $state("left")
  const ALIGN = [
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
  ]
  let styles = $state(["bold"])
  const STYLES = [
    { value: "bold", label: "Bold" },
    { value: "italic", label: "Italic" },
    { value: "underline", label: "Underline" },
  ]
</script>

<div class="mx-auto grid max-w-sm justify-items-center gap-4">
  <DitherToggleGroup modelValue={align} onUpdateModelValue={(v) => (align = v as string)} options={ALIGN} />
  <DitherToggleGroup
    modelValue={styles}
    onUpdateModelValue={(v) => (styles = v as string[])}
    options={STYLES}
    type="multiple"
  />
  <p class="font-mono text-[11px] text-muted-foreground">align: "{align}", styles: [{styles.join(", ")}]</p>
</div>

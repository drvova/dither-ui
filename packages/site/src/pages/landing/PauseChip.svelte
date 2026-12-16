<!-- The pause control of a surface that moves by itself (WCAG 2.2.2): a
  round toggle button (stable name, `aria-pressed` while paused) whose glyph
  morphs pause and play. 32px, the chrome hit-area floor. -->
<script lang="ts">
  import "./PauseChip.css"

  let {
    modelValue,
    onUpdateModelValue,
    label,
    class: className,
  }: {
    /** Whether the surface plays. */
    modelValue: boolean
    onUpdateModelValue?: (playing: boolean) => void
    label: string
    class?: string
  } = $props()
</script>

<button
  type="button"
  class={`pause-chip-scope pause-chip${className ? ` ${className}` : ""}`}
  aria-pressed={!modelValue}
  aria-label={label}
  onclick={() => onUpdateModelValue?.(!modelValue)}
  ><span class="pause-glyph" data-paused={modelValue ? undefined : "true"} aria-hidden="true"></span></button
>

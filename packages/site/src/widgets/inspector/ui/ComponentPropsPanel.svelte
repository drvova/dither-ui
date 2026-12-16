<!-- Spec-driven prop controls for a registry component, shared between the
  standalone component artboard panel and screen-cell editing. -->
<script lang="ts">
  import type { ComponentEntry, PropSpec } from "@/entities/widget"
  import { safeUrl } from "@/shared/lib/routes"
  import { breakable } from "@/shared/lib/words"
  import ColorField from "@/shared/ui/ColorField.svelte"
  import NumberField from "@/shared/ui/NumberField.svelte"
  import Segmented from "@/shared/ui/Segmented.svelte"
  import Toggle from "@/shared/ui/Toggle.svelte"
  import { asFieldColor, FIELD, ROW } from "./fields"

  let {
    entry,
    target,
  }: {
    entry: ComponentEntry
    target: { props: Record<string, unknown>; slotText: string | null }
  } = $props()

  const inputValue = (e: Event) => (e.target as HTMLInputElement).value
  const listText = (v: unknown) => (Array.isArray(v) ? v.join(", ") : String(v ?? ""))
  const setProp = (key: string, value: unknown) => {
    target.props[key] = value
  }
  /** A url prop takes only what the document's sanitizer would keep; a
   * script URL typed here never reaches the component. */
  const setText = (spec: PropSpec, value: string) =>
    setProp(spec.key, spec.kind !== "url" || safeUrl(value) ? value : "")
  function setList(key: string, e: Event) {
    setProp(
      key,
      inputValue(e)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    )
  }
</script>

<div class="flex flex-col gap-3">
  {#if target.slotText != null}<label class={ROW}
      ><span class="prop-name">text</span><input
        value={target.slotText ?? ""}
        type="text"
        name="component-slot"
        autocomplete="off"
        class={FIELD}
        oninput={(e) => (target.slotText = inputValue(e))}
      /></label
    >{/if}{#each entry.props as spec (spec.key)}{#if spec.kind === "text" || spec.kind === "url"}<label class={ROW}
        ><span class="prop-name">{breakable(spec.key)}</span><input
          value={target.props[spec.key] as string}
          type={spec.kind === "url" ? "url" : "text"}
          name="prop-{spec.key}"
          autocomplete="off"
          class={FIELD}
          oninput={(e) => setText(spec, inputValue(e))}
        /></label
      >{:else if spec.kind === "list"}<label class={ROW}
        ><span class="prop-name">{breakable(spec.key)}</span><input
          value={listText(target.props[spec.key])}
          type="text"
          name="prop-{spec.key}"
          autocomplete="off"
          placeholder="One, Two, Three"
          class={FIELD}
          onchange={(e) => setList(spec.key, e)}
        /></label
      >{:else if spec.kind === "number"}<NumberField
        modelValue={target.props[spec.key] as number}
        label={spec.key}
        min={spec.min}
        max={spec.max}
        step={spec.step}
        onUpdateModelValue={(v) => setProp(spec.key, v)}
      />{:else if spec.kind === "select"}<Segmented
        modelValue={target.props[spec.key] as string}
        options={spec.options}
        label={spec.key}
        onUpdateModelValue={(v) => setProp(spec.key, v)}
      />{:else if spec.kind === "color"}<div class="text-[11px] text-muted-foreground">
        <span class="mb-1 block">{breakable(spec.key)}</span>
        <ColorField
          modelValue={asFieldColor(target.props[spec.key])}
          onUpdateModelValue={(v) => setProp(spec.key, v)}
        />
      </div>{:else if spec.kind === "boolean"}<Toggle
        modelValue={target.props[spec.key] as boolean}
        label={spec.key}
        onUpdateModelValue={(v) => setProp(spec.key, v)}
      />{/if}{/each}
</div>

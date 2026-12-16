<!-- A control's label, help text and error around it: the control inside
  reads its id, what describes it and whether it is invalid from here. -->
<script lang="ts">
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { provideField } from "../runtime/field.svelte"
  import type { DitherFieldProps } from "./props"

  let { label, description, error, for: forId, children }: DitherFieldProps = $props()

  const uid = $props.id()
  const base = `dk-field-${uid}`
  const controlId = $derived(forId ?? `${base}-control`)
  const helpId = `${base}-help`
  const labelId = `${base}-label`
  const describedBy = $derived(error || description ? helpId : undefined)
  const invalid = $derived(!!error)

  provideField({
    controlId: () => controlId,
    labelId: () => (label ? labelId : undefined),
    describedBy: () => describedBy,
    invalid: () => invalid,
  })
</script>

<div class="grid gap-1.5">
  {#if label}<label id={labelId} for={controlId} class="text-[12px] font-medium text-foreground/90">{label}</label
    >{/if}{@render children?.()}{#if error}<p
      id={helpId}
      role="alert"
      class="flex items-center gap-1.5 text-[11px]"
      style="color: {cssColor('red')}"
    ><span aria-hidden="true" class="inline-block size-1.5" style="background: {cssColor('red')}"></span>{error}</p
    >{:else if description}<p id={helpId} class="text-[11px] leading-relaxed text-muted-foreground">
      {description}
    </p>{/if}
</div>

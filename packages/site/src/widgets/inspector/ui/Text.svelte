<!-- A named text field of the panel: the name in the column, the model
  written as it is typed. -->
<script lang="ts">
  import { FIELD, ROW } from "./fields"

  let {
    label,
    name,
    value,
    set,
    placeholder,
    onChange,
  }: {
    label: string
    name: string
    value: string
    set: (value: string) => void
    placeholder?: string
    onChange?: () => void
  } = $props()
</script>

<label class={ROW}
  ><span class="prop-name">{label}</span><input
    {value}
    type="text"
    {name}
    autocomplete="off"
    {placeholder}
    class={FIELD}
    oninput={(e) => set(e.currentTarget.value)}
    onchange={() => onChange?.()}
  /></label
>

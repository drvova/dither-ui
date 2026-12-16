<!-- A control of the controls family inside a DitherField, for the specs. -->
<script lang="ts">
  import type { Component } from "svelte"
  import Field from "../../src/svelte/controls/Field.svelte"
  import type { DitherFieldProps } from "../../src/svelte/controls/props"

  let {
    field = {},
    of: Of,
    ...rest
  }: { field?: DitherFieldProps; of: Component<Record<string, unknown>> } & Record<string, unknown> = $props()
</script>

<Field {...field}>
  <Of {...rest} />
</Field>

<!-- A controlled field for the specs: holds its value as the page that
  shows it would, handing each new one to the field and to `onchange`. -->
<script lang="ts" generics="T">
  import { untrack, type Component } from "svelte"

  let {
    of: Of,
    value,
    onchange,
    ...rest
  }: {
    of: Component<Record<string, unknown>>
    value: T
    onchange?: (value: T) => void
  } & Record<string, unknown> = $props()

  // The page holds its own value from the first one on.
  let current = $state(untrack(() => value))
  const update = (next: T) => {
    current = next
    onchange?.(next)
  }
</script>

<Of {...rest} modelValue={current} onUpdateModelValue={update} />

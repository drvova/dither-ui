<!-- Semantics only: a `<form>` that suppresses the native validation UI and
  exposes a clean submit event. -->
<script lang="ts">
  import type { DitherFormProps } from "./props"

  let { onSubmit, children, ...rest }: DitherFormProps = $props()
</script>

<form
  {...rest}
  novalidate
  onsubmit={(e) => {
    e.preventDefault()
    onSubmit?.()
  }}
>
  {@render children?.()}
</form>

<!-- A 16-unit stroke icon from the tools' path data. -->
<script lang="ts">
  let { d, size = 16 }: { d: string; size?: number } = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 16 16"
  fill="none"
  stroke="currentColor"
  stroke-width="1.3"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"><path {d} /></svg
>

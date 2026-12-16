<script lang="ts">
  import { DitherAvatar } from "@dither-kit"

  let props: { name?: string } = $props()
</script>

<div class="flex items-end justify-center gap-3">
  <!-- same name, same face, at any size -->
  <DitherAvatar name={props.name ?? "ada"} size={24} />
  <DitherAvatar name={props.name ?? "ada"} size={32} />
  <DitherAvatar name={props.name ?? "ada"} size={48} />
  <DitherAvatar name={props.name ?? "ada"} size={64} />
</div>

<!-- Art driven on cue, as a part holds it, for the specs: the drive handed
  to `expose`, ended when the part goes. -->
<script lang="ts">
  import { untrack } from "svelte"
  import { useDrive } from "@/pages/landing/drive.svelte"

  let { expose }: { expose: (drive: ReturnType<typeof useDrive>) => void } = $props()
  const drive = useDrive()
  untrack(() => expose(drive))
</script>

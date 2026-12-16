<!-- A schedule with its events handed on as `items`, for the specs:
  testing-library reads an `events` prop as an option of its own. -->
<script lang="ts">
  import DitherSchedule from "../../src/svelte/surfaces/DitherSchedule.svelte"
  import type { DitherScheduleProps, ScheduleEvent } from "../../src/svelte/surfaces/props"

  let { items, ...rest }: Omit<DitherScheduleProps, "events"> & { items: ScheduleEvent[] } = $props()
</script>

<DitherSchedule events={items} {...rest} />

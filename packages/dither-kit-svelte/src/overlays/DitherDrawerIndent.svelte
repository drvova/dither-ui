<!-- Wrap your app's main UI: it scales back while any root drawer inside is
  open, the same channel nested drawers use, provided at app level. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { provideDrawerChannel } from "./drawer"
  import type { DitherDrawerIndentProps } from "./props"

  let { class: className, children }: DitherDrawerIndentProps = $props()

  let openCount = $state(0)
  provideDrawerChannel({ notify: (d) => (openCount += d) })
</script>

<div
  class={cn(
    "origin-top transition-[transform,filter,border-radius] duration-200 motion-reduce:transition-none",
    openCount > 0 ? "scale-[0.98] rounded-xl brightness-75" : "",
    className,
  )}
>{@render children?.()}</div>

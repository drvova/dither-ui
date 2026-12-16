<!--
  On this page (the rail right of the content at xl): the parts of the
  section in view, each a button that scrolls to it, the first (the
  section's heading) marked. Under lg the sections sheet lists them under
  the section's link.
-->
<script lang="ts">
  import { DitherIcon } from "@dither-ui/kit"
  import { NAV_LINK, type PagePart } from "./nav"

  let { parts, onGo }: { parts: PagePart[]; onGo?: (el: HTMLElement) => void } = $props()
</script>

<nav aria-label="On this page"
  ><p class="flex items-center gap-2 text-[11px] font-medium text-foreground">
    <DitherIcon name="Menu" size={13} strokeWidth={1.5} />On this page
  </p><ul class="mt-2.5 grid gap-0.5 border-l border-border/60"
    >{#each parts as p, i (i)}<li
        ><button
          type="button"
          class="-ml-px block w-full border-l pl-3 text-left transition-colors hover:border-foreground/40 hover:text-foreground {NAV_LINK.rail} {i ===
          0
            ? 'border-foreground text-foreground'
            : 'border-transparent text-muted-foreground'}"
          onclick={() => onGo?.(p.el)}>{p.label}</button
        ></li
      >{/each}</ul
  ></nav
>

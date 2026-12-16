<script module lang="ts">
  import { DitherRail } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherRail,
    title: "Rail",
    studio: { group: "structure", frame: { w: 220, h: 300 }, controls: { label: { demo: "Rail" }, side: {} } },
  })
</script>

<script lang="ts">
  import { DitherAvatar, DitherSidebarItem, DitherTooltip } from "@dither-kit"
</script>

<div class="mx-auto flex h-72 max-w-sm overflow-hidden rounded-lg border border-border/60">
  <!-- icons only: each item's name rides in a tooltip -->
  <DitherRail label="Demo rail"
    >{#snippet header()}<div class="grid h-8 place-items-center">
        <span class="inline-block size-2.5 rounded-[2px] bg-foreground"></span>
      </div>{/snippet}{#snippet footer()}<div class="grid place-items-center border-t border-border/60 pt-2">
        <DitherAvatar name="Ada Byte" size={22} />
      </div>{/snippet}{#each ["Home", "Library", "Exports"] as i}<DitherTooltip text={i}
        ><DitherSidebarItem label={i} active={i === "Home"} /></DitherTooltip
      >{/each}</DitherRail
  >
  <div class="grid min-w-0 flex-1 place-items-center text-[12px] text-muted-foreground"> Content </div>
</div>

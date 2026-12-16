<script module lang="ts">
  import { DitherClickOutside } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherClickOutside,
    title: "Click outside",
    studio: { group: "structure", frame: { w: 240, h: 110 }, controls: { enabled: {} }, slot: "Press outside this" },
  })
</script>

<script lang="ts">
  let open = $state(false)
</script>

<div class="flex justify-center">
  <DitherClickOutside enabled={open} onOutside={() => (open = false)}
    ><div class="grid gap-2">
      <button
        class="rounded-md border border-border/60 px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        type="button"
        onclick={() => (open = !open)}
        >{#if open}{"menu open: click anywhere outside"}{:else}{"open the menu"}{/if}</button
      >
      {#if open}<div class="rounded-md border border-border/60 bg-card p-2 text-[11px] text-muted-foreground"
          >Pressing outside closes this.</div
        >{/if}
    </div></DitherClickOutside
  >
</div>

<!-- A full-screen sheet's head (the menu, the docs' sections): the header
  itself, standing where it stood, so opening a sheet moves nothing but the
  key that opened it, which turns to "Close" in its place under the close
  mark, an X in the brand's pixel. What the sheet is may stand in the
  middle (`children`). The close key is the sheet's first stop. -->
<script lang="ts">
  import BrandMark from "@/shared/ui/BrandMark.svelte"
  import { CLOSE_CELLS, SHEET_HEAD_FOOT } from "./menu"
  import type { SheetHeadProps } from "./props"

  let { closeLabel, onClose, children }: SheetHeadProps = $props()
</script>

<div class="site-head sheet-head" style:padding-bottom={`${SHEET_HEAD_FOOT}px`}
  ><div class="site-capsule text-xs"
    ><span class="flex h-8 items-center gap-2.5 whitespace-nowrap pl-2"
      ><BrandMark size={13} /><span class="max-[359px]:sr-only">dither-ui</span></span
    >{@render children?.()}<!-- svelte-ignore a11y_autofocus --><button
      type="button"
      class="nav-a menu-key"
      aria-label={closeLabel}
      autofocus
      onclick={() => onClose?.()}
      ><BrandMark cells={CLOSE_CELLS} size={14} /><span class="max-[359px]:sr-only" aria-hidden="true"
        >Close</span
      ></button
    ></div
  ></div
>

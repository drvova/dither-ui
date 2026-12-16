<!-- Stamps the whole glyph set as `<symbol>` sheets once (id:
  `di-icon-<Name>`) for `<use href="#di-icon-Name">`: hidden, aria-hidden;
  `class` and other attrs fall through to the svg. -->
<script lang="ts">
  import { iconSymbols } from "@dither-ui/kit/engine/icons.ts"
  import type { IconSetProps } from "./props"

  let props: IconSetProps = $props()
</script>

<svg aria-hidden="true" style="display: none" focusable="false" {...props}>{@html iconSymbols()}</svg>

<!-- The bento's styling card: one snippet of kit components, rendered live on
  the left and written on the right in the picked styling system by the
  translator the docs and the Studio's export use (`restyle`), CSS
  Modules first. Loaded as the card nears the viewport: the translator carries the
  compiled utility map. -->
<script lang="ts" module>
  // The snippet is the live card's own markup, so what is shown is what runs.
  const SNIPPET = `<div class="flex flex-col gap-3 rounded-lg bg-background p-4">
  <DitherHeading level="3" size="4">Invoices</DitherHeading>
  <p class="text-xs text-muted-foreground">12 paid this week, none overdue.</p>
  <DitherButton color="blue" class="w-full">Send reminders</DitherButton>
</div>`
</script>

<script lang="ts">
  import { DitherButton, DitherHeading } from "@dither-ui/kit"
  import { restyle, type Styling, STYLING_LABELS, STYLINGS } from "@/shared/lib/restyle"
  import "./ExportScene.css"

  let system = $state<Styling>("modules")
  const code = $derived(restyle(SNIPPET, system))
  // Each line with its own indent, so a line that wraps hangs under itself.
  const lines = $derived(code.split("\n").map((text) => ({ text, indent: text.search(/\S|$/) })))
</script>

<div class="export-scene-scope export"
  ><div class="export-live"
    ><div class="flex flex-col gap-3 rounded-lg bg-background p-4"
      ><DitherHeading level="3" size="4">Invoices</DitherHeading><p class="text-xs text-muted-foreground">
        12 paid this week, none overdue.
      </p><DitherButton color="blue" class="w-full">Send reminders</DitherButton></div
    ></div
  ><div class="export-side"
    ><div class="seg" role="group" aria-label="Styling system"
      >{#each STYLINGS as s (s)}<button type="button" aria-pressed={system === s} onclick={() => (system = s)}
          >{STYLING_LABELS[s]}</button
        >{/each}</div
    ><!-- svelte-ignore a11y_no_noninteractive_tabindex --><pre
      class="export-code"
      tabindex="0"
      aria-label="The card's code"><code
        >{#each lines as l, i (i)}<span class="ln" style:--indent={l.indent}>{l.text}</span>{/each}</code
      ></pre></div
  ></div
>

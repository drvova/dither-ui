<!--
  One docs section, as every pack writes it: its element (a direct child of
  the docs' flow, which shows one at a time), its id, its shell and its
  heading all from its nav item (`DOCS` in `groups.ts`), so a section and
  the sidebar, the sitemap and its links can never name it apart. Under its
  demos, the line that adds the kit components they use to a project.
-->
<script lang="ts">
  import { onMount } from "svelte"
  import { headingOf, sectionItem } from "@/pages/docs/groups"
  import { addCommand, kitNamesIn } from "@/shared/lib/add-command"
  import { chosenStyling } from "@/shared/lib/styling-choice"
  import { assetPath } from "@/shared/lib/routes"
  import CodeBlock from "@/shared/ui/CodeBlock.svelte"
  import { provideSectionKit, useOpened } from "./context"
  import type { DocSectionProps } from "./props"

  let { id, class: hook, head, defer, children }: DocSectionProps = $props()

  /** The shell every section stands in: its room above, and where a jump to
   * it stops under the header. */
  const SHELL = "mt-16 scroll-mt-24"

  const item = $derived(sectionItem(id))
  // a deferred section renders once it has been shown, and then stays (a
  // section keeps its id for its life)
  // svelte-ignore state_referenced_locally
  const shownHere = useOpened(id)
  const opened = $derived(!defer || shownHere())

  // the code each of the section's cards shows: its add line names their kit components
  let codes = $state<(() => string)[]>([])
  provideSectionKit({
    code(code) {
      codes.push(code)
      return () => (codes = codes.filter((c) => c !== code))
    },
  })
  const names = $derived([...new Set(codes.flatMap((c) => kitNamesIn(c())))])
  // the line names the site the page is served by, read in a browser
  let site = $state<string>()
  onMount(() => (site = new URL(assetPath(""), location.origin).href))
</script>

{#snippet heading()}<h2 class="text-lg tracking-tight">{headingOf(item)}</h2>{/snippet}<section
  id={item.id}
  class={hook ? `${hook} ${SHELL}` : SHELL}
  >{#if head}{@render head(heading)}{:else}{@render heading()}{/if}{#if opened}{@render children?.()}{/if}{#if names.length}<div
      class="mt-8"
      data-add-line
      ><div class="text-[13px] text-foreground">Add it to your project</div><div
        class="mt-0.5 text-[12px] leading-relaxed text-muted-foreground"
        >One line copies {names.join(", ")} and every kit file they need into your project, in the styling system picked
        in the header.</div
      ><CodeBlock class="mt-3" code={addCommand(names, { styling: chosenStyling(), site })} /></div
    >{/if}</section
>

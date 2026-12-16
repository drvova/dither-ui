<!-- Lines typed out, held, deleted and the next typed, in CSS: one clock on
  the host (`TextType.css`) and every letter shown inside its own time, so
  the kit clock holds it when directed. Reduced motion shows the first
  line whole. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { TYPE_LEAD, typedLetters } from "@dither-ui/kit/engine/text-motion.ts"
  import type { TextTypeProps } from "./props"
  import "@dither-ui/kit/engine/TextType.css"

  let {
    texts = ["Type this out.", "Then this."],
    typingSpeed = 60,
    deletingSpeed = 35,
    pause = 1400,
    loop = true,
    cursor = true,
    class: className,
  }: TextTypeProps = $props()

  const list = $derived(texts.length ? texts : [""])
  const run = $derived(typedLetters({ texts: list, typingSpeed, deletingSpeed, pause, loop }))
  /** Where the first line stands whole, ms: what reduced motion shows. */
  const rest = $derived.by(() => {
    const first = run.lines[0] ?? []
    return first.length ? first[first.length - 1]!.from : 0
  })
</script>

<span
  class={cn("dk-text-type inline-block whitespace-pre", className)}
  style:--dk-type-lead={`${TYPE_LEAD}ms`}
  style:--dk-type-period={`${run.period}ms`}
  style:--dk-type-span={String(run.period)}
  style:--dk-type-rest={String(rest / run.period)}
  style:--dk-type-loops={loop ? "infinite" : "1"}
  aria-label={list.join(" ")}
  ><span aria-hidden="true"
    >{#each run.lines as line, k (k)}{#each line as letter, j (j)}<span
          class="dk-type-char"
          style:--dk-from={String(letter.from)}
          style:--dk-to={String(Number.isFinite(letter.to) ? letter.to : 1e9)}>{letter.char}</span
        >{/each}{/each}</span
  >{#if cursor}<span class="dither-caret" aria-hidden="true">|</span>{/if}</span
>

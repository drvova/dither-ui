<!--
  The switches that act on the whole docs page: what its code is written
  in, its interface sounds (Kobra's: taps, switches, copies) and its theme,
  printed in through the matrix. The reader's own, kept across visits. The
  browser chrome wears the page's ground in the theme picked: the head's
  `theme-color` (rendered with the page) is set to the ground as it turns.
-->
<script lang="ts">
  import { onMount } from "svelte"
  import { DitherIcon } from "@dither-ui/kit"
  import { restoreStyling, setStyling, STYLING_LABELS, STYLINGS } from "@/shared/lib/restyle"
  import { play, restoreSounds, setSounds, sounds } from "@/shared/lib/sound"
  import { soundsOn } from "@/shared/lib/sound-switch"
  import { chosenStyling } from "@/shared/lib/styling-choice"
  import { useTheme } from "@/shared/lib/useTheme.svelte"

  const theme = useTheme()
  $effect(() => {
    const tint = theme.ground
    if (tint) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tint)
  })
  onMount(() => {
    restoreSounds()
    restoreStyling()
  })
  const styling = $derived(chosenStyling())
  const on = $derived(soundsOn())
  function flipTheme() {
    play("theme")
    theme.turn()
  }
  function flipSounds() {
    setSounds(!sounds())
    if (sounds()) play("on")
  }
  /* A toggle taps only when it changes something. */
  function choose(apply: () => void, already: boolean) {
    if (!already) play("tap")
    apply()
  }
</script>

<div class="flex flex-wrap items-center gap-2 text-muted-foreground"
  ><div class="track max-lg:hidden" role="group" aria-label="Styling"
    >{#each STYLINGS as s (s)}<button
        type="button"
        aria-pressed={styling === s}
        class="h-6 px-2.5 text-[11px] transition-colors {styling === s ? 'ring-on' : 'hover:text-foreground'}"
        onclick={() => choose(() => setStyling(s), styling === s)}>{STYLING_LABELS[s]}</button
      >{/each}</div
  ><button
    type="button"
    class="flex size-8 items-center justify-center transition-colors hover:text-foreground"
    aria-label="Interface sounds"
    aria-pressed={on}
    title="Interface sounds: {on ? 'on' : 'off'}"
    onclick={flipSounds}><DitherIcon name={on ? "Volume" : "VolumeOff"} size={15} strokeWidth={1.5} /></button
  ><button
    type="button"
    class="flex size-8 items-center justify-center transition-colors hover:text-foreground"
    aria-label={theme.dark ? "Use light theme" : "Use dark theme"}
    onclick={flipTheme}><DitherIcon name={theme.dark ? "Sun" : "Moon"} size={15} strokeWidth={1.5} /></button
  ></div
>

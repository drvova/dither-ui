<!--
  The kit's basic surfaces: the button, the avatar, the gradient and the
  image, each a playground whose pickers drive one preview and its code.
-->
<script module lang="ts">
  import {
    cssColor,
    DitherAvatar,
    type ButtonVariant,
    type DitherColor,
    type GradientDirection,
    type PixelBloom,
  } from "@dither-ui/kit"
  import { exampleCode } from "../example-code"
  import { assetPath } from "@/shared/lib/routes"
  import DemoCard from "../DemoCard.svelte"
  import { COLORS, VARIANTS } from "../demo-data"
  import DocSection from "../DocSection.svelte"
  import { thumbClass, thumbLabel } from "../gallery"
  import PropsTable from "../PropsTable.svelte"
  import { kitTable, type PropRow } from "../props-table"
  import buttonProps from "virtual:dither-props/DitherButton"
  import avatarProps from "virtual:dither-props/DitherAvatar"
  import gradientProps from "virtual:dither-props/DitherGradient"
  import imageProps from "virtual:dither-props/DitherImage"
  import ButtonExample from "./examples/button.svelte"
  import buttonCode from "./examples/button.svelte?raw"
  import AvatarExample from "./examples/avatar.svelte"
  import avatarCode from "./examples/avatar.svelte?raw"
  import GradientExample from "./examples/gradient.svelte"
  import gradientCode from "./examples/gradient.svelte?raw"
  import ImageExample from "./examples/image.svelte"
  import imageCode from "./examples/image.svelte?raw"

  // A picked tile or chip wears the site's pressed state (ink in a ring), so
  // the pick reads on either theme, never a fill a shade off the ground.
  const chipClass = (active: boolean) =>
    `rounded px-2.5 py-1 text-[11px] transition-colors ${active ? "ring-on" : "text-muted-foreground hover:text-foreground"}`

  const BLOOMS: PixelBloom[] = ["off", "low", "high", "aura"]

  const AVATAR_NAMES = ["ada", "linus", "grace", "alan", "edsger", "barbara"]

  const BUTTON_COLORS: DitherColor[] = ["green", "blue", "purple", "pink", "orange", "red"]

  const DIRECTIONS: GradientDirection[] = ["up", "down", "left", "right"]

  export const API: Record<string, PropRow[]> = {
    button: kitTable(buttonProps, { join: [["loading", "disabled"]] }),
    avatar: kitTable(avatarProps),
    gradient: kitTable(gradientProps, { join: [["maxCols", "maxRows"]] }),
    image: kitTable(imageProps, { join: [["maxCols", "maxRows"]] }),
  }
</script>

<script lang="ts">
  // Button playground — one preview, three pickers.
  const btn = $state({
    variant: "gradient" as ButtonVariant,
    color: "blue" as DitherColor,
    bloom: "off" as PixelBloom,
  })
  // Avatar playground — picking a name replays the pixel entrance at all sizes.
  let avatarName = $state("ada")
  let avatarReplay = $state(0)
  function pickAvatar(n: string) {
    avatarName = n
    avatarReplay += 1
  }
  // Gradient playground.
  const grad = $state({ direction: "up" as GradientDirection, from: "blue" as DitherColor })
  // The button's picks as the example takes them: bloom off is its default, left out.
  const buttonPicks = () => ({
    color: btn.color,
    variant: btn.variant,
    bloom: btn.bloom === "off" ? undefined : btn.bloom,
  })
</script>

<!-- Button --><DocSection defer id="button"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >A button printed in tone classes with the page; its density lifts on hover and again on press. Four fills, seven
    colors, optional <code class="text-foreground/80">bloom</code>, and static/precompiled raster paths.</p
  ><DemoCard code={exampleCode(buttonCode, buttonPicks())}
    ><div class="grid justify-items-center gap-8">
      <ButtonExample {...buttonPicks()} />
      <div class="grid justify-items-center gap-3">
        <div class="flex flex-wrap items-center justify-center gap-1 rounded-md border border-border/60 p-1">
          {#each VARIANTS as v}<button
              type="button"
              aria-pressed={btn.variant === v}
              class={chipClass(btn.variant === v)}
              onclick={() => (btn.variant = v)}>{v}</button
            >{/each}
        </div>
        <div class="flex flex-wrap items-center justify-center gap-1 rounded-md border border-border/60 p-1">
          {#each BLOOMS as b}<button
              type="button"
              aria-pressed={btn.bloom === b}
              class={chipClass(btn.bloom === b)}
              onclick={() => (btn.bloom = b)}>bloom {b as string}</button
            >{/each}
        </div>
        <div class="flex items-center gap-2">
          {#each BUTTON_COLORS as c}<button
              type="button"
              aria-label={`Color ${c}`}
              aria-pressed={btn.color === c}
              class={`size-6 rounded-[4px] transition-transform ${
                btn.color === c ? "ring-1 ring-foreground ring-offset-2 ring-offset-background" : "hover:scale-110"
              }`}
              style:background-color={cssColor(c)}
              onclick={() => (btn.color = c)}
            ></button>{/each}
        </div>
      </div>
    </div></DemoCard
  ><PropsTable rows={API.button} /></DocSection
><!-- Avatar --><DocSection defer id="avatar"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >A deterministic identicon: the same name always draws the same face, at any size.</p
  ><DemoCard code={exampleCode(avatarCode, { name: avatarName })}
    ><!-- a pick mounts the faces anew, so their pixel entrance plays again -->{#each [avatarReplay]}<AvatarExample
        name={avatarName}
      />{/each}</DemoCard
  ><h3 class="mt-8 text-[12px] text-muted-foreground">Names</h3><div class="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
    {#each AVATAR_NAMES as n}<button
        type="button"
        aria-pressed={avatarName === n}
        class={thumbClass(avatarName === n)}
        onclick={() => pickAvatar(n)}
        ><div class="pointer-events-none flex justify-center">
          <DitherAvatar name={n} size={40} animate={false} />
        </div><div class={thumbLabel(avatarName === n)}>{n}</div></button
      >{/each}
  </div><PropsTable rows={API.avatar} /></DocSection
><!-- Gradient --><DocSection defer id="gradient"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >A background wash that fades through the Bayer matrix instead of alpha, in four directions and any palette color.</p
  ><DemoCard code={exampleCode(gradientCode, { ...grad })}
    ><div class="grid gap-5">
      <GradientExample from={grad.from} direction={grad.direction} />
      <div class="flex flex-wrap items-center justify-center gap-4">
        <div class="flex items-center gap-1 rounded-md border border-border/60 p-1">
          {#each DIRECTIONS as dir}<button
              type="button"
              aria-pressed={grad.direction === dir}
              class={chipClass(grad.direction === dir)}
              onclick={() => (grad.direction = dir)}>{dir}</button
            >{/each}
        </div>
        <div class="flex items-center gap-2">
          {#each COLORS as c}<button
              type="button"
              aria-label={`Color ${c}`}
              aria-pressed={grad.from === c}
              class={`size-6 rounded-[4px] transition-transform ${
                grad.from === c ? "ring-1 ring-foreground ring-offset-2 ring-offset-background" : "hover:scale-110"
              }`}
              style:background-color={cssColor(c)}
              onclick={() => (grad.from = c)}
            ></button>{/each}
        </div>
      </div>
    </div></DemoCard
  ><PropsTable rows={API.gradient} /></DocSection
><!-- Image --><DocSection defer id="image"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >Ordered-dithers any image into chunky cells; edges can dissolve into the page. Below: the site's own sprite sheet
    run through it.</p
  ><DemoCard code={exampleCode(imageCode)}
    ><!-- the demo asks for the sheet under the site's base path; the code, at the root --><ImageExample
      src={assetPath("/sprites.webp")}
    /></DemoCard
  ><PropsTable rows={API.image} /></DocSection
>

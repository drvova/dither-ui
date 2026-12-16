<!-- A still widget on the canvas: the gradient, avatar, button and image
  widgets, a registry component (generic by default, composed where its
  context or slots ask for it) and a screen of them. A reel is
  `FrameRenderer`'s. A surface that bakes its look at mount is made anew
  (`{#key}`) whenever what it bakes changes. -->
<script lang="ts">
  import * as kit from "@dither-ui/kit"
  import { DitherAvatar, DitherButton, DitherGradient, DitherImage, toast } from "@dither-ui/kit"
  import {
    boundProps,
    type ComponentEntry,
    componentEntry,
    demoToast,
    fieldLabel,
    type WidgetModel,
  } from "@/entities/widget"
  import { editor } from "@/entities/editor/model/store.svelte"
  import FieldWrap from "./FieldWrap.svelte"
  import { kitComponent, modelProps } from "./kit-part"
  import ScreenRenderer from "./ScreenRenderer.svelte"
  import "./WidgetRenderer.css"

  /** A widget that plays no other frames: a reel is `FrameRenderer`'s. */
  type StillWidget = Exclude<WidgetModel, { kind: "reel" }>

  let { widget, artboardId }: { widget: StillWidget; artboardId: string } = $props()

  const component = $derived(widget.kind === "component" ? widget : null)
  // Registry-driven kit component: resolved by export name, list props mapped.
  const Part = $derived(component ? kitComponent(component.is) : undefined)
  const partProps = $derived(component ? boundProps(component.is, component.props) : {})
  const label = $derived(component ? fieldLabel(component.is, component.props) : null)
  const entry = $derived(component ? componentEntry(component.is) : undefined)
  const bound = $derived(component ? modelProps(component.is, component) : {})
  const updateModel = (value: unknown) => {
    if (component) component.model = value
  }
  const triggerToast = () => {
    if (!component) return
    const { message, color } = demoToast(component.props)
    toast(message, { color })
  }
  const demo = (name: NonNullable<ComponentEntry["demo"]>) => entry?.demo === name
</script>

{#snippet opener()}<button type="button" class="demo-trigger" onclick={() => updateModel(true)}
    >Open {entry?.label.toLowerCase()}</button
  >{/snippet}

{#if widget.kind === "avatar"}
  <!-- Sized to fill the frame's shorter side. -->
  <div class="flex h-full w-full items-center justify-center">
    <DitherAvatar
      name={widget.name}
      pattern={widget.source !== "seed" && widget.pattern ? (widget.pattern ?? undefined) : undefined}
      color={widget.autoColor ? undefined : widget.color}
      mirror={widget.mirror}
      grid={widget.grid}
      cellPx={widget.cellPx}
      density={widget.density}
      offTier={widget.offTier}
      bloom={widget.bloom}
      animate={widget.animate}
      animationDuration={widget.animationDuration}
      replayToken={editor.replayToken}
      class="aspect-square h-full max-h-full w-auto rounded-lg"
    />
  </div>
{:else if widget.kind === "button"}
  <!-- Centred at natural size. -->
  <div class="flex h-full w-full items-center justify-center">
    {#key `${widget.color}-${widget.variant}-${widget.cell}-${JSON.stringify(widget.bloom)}`}<DitherButton
        color={widget.color}
        variant={widget.variant}
        cell={widget.cell}
        bloom={widget.bloom}
        class="px-6 py-3 text-sm">{widget.label}</DitherButton
      >{/key}
  </div>
{:else if component}
  {@const w = component}
  <div class="widget-renderer-scope flex h-full w-full items-center justify-center overflow-visible p-2">
    {#if Part && !entry?.demo}<FieldWrap {label} class="w-full"
        >{#if w.slotText != null}<Part {...partProps} {...bound} class="max-h-full max-w-full">{w.slotText}</Part
          >{:else}<Part {...partProps} {...bound} class="max-h-full max-w-full" />{/if}</FieldWrap
      >{:else if demo("tab-panel")}<kit.DitherTabs tabs={["One", "Two"]} modelValue="One"
        ><kit.DitherTabPanel value="One">{w.slotText}</kit.DitherTabPanel></kit.DitherTabs
      >{:else if Part && demo("field")}<Part {...partProps}><kit.DitherInput placeholder="you@example.com" /></Part
      >{:else if Part && demo("fieldset")}<Part {...partProps}
        ><kit.DitherField label="Name"><kit.DitherInput /></kit.DitherField></Part
      >{:else if Part && demo("form")}<Part {...partProps} class="grid w-full gap-3"
        ><kit.DitherField label="Email"><kit.DitherInput /></kit.DitherField><kit.DitherButton
          >Submit</kit.DitherButton
        ></Part
      >{:else if Part && demo("screen")}<Part {...partProps}
        ><div class="relative h-full w-full overflow-hidden"><kit.DitherGradient from="purple" /></div></Part
      >{:else if Part && demo("stage")}<Part {...partProps} class="h-full w-full"
        ><kit.DitherLayer
          keyframes={[
            { x: "-30cqw", opacity: 0.3 },
            { x: "30cqw", opacity: 1 },
          ]}
          duration={3}
          yoyo
          loop
          class="grid place-items-center"
          ><span class="rounded-md border border-border bg-card px-3 py-1 text-xs">layer in container units</span
          ></kit.DitherLayer
        ><kit.DitherLayer
          keyframes={[
            { rotate: 0, scale: 0.7 },
            { rotate: "1turn", scale: 1 },
          ]}
          duration={6}
          loop
          class="grid place-items-center"><span class="size-12 border border-border/70"></span></kit.DitherLayer
        ></Part
      >{:else if Part && demo("layer")}<kit.DitherStage duration={4} class="h-full w-full"
        ><Part
          {...partProps}
          keyframes={[
            { x: "-30cqw", y: "-20cqh" },
            { x: "30cqw", y: "20cqh" },
          ]}
          class="grid place-items-center text-xs">{w.slotText}</Part
        ></kit.DitherStage
      >{:else if Part && demo("toolbar")}<Part {...partProps}
        ><kit.DitherToggle modelValue={false}>Bold</kit.DitherToggle><kit.DitherToggle modelValue={false}
          >Italic</kit.DitherToggle
        ></Part
      >{:else if Part && demo("sidebar")}<Part {...partProps} modelValue={w.model} onUpdateModelValue={updateModel}
        ><kit.DitherSidebarGroup label="Workspace"
          ><kit.DitherSidebarItem label="Dashboard" active badge="3" /><kit.DitherSidebarSub
            label="Projects"
            modelValue={true}><kit.DitherSidebarItem label="Website" /></kit.DitherSidebarSub
          ></kit.DitherSidebarGroup
        ></Part
      >{:else if demo("toaster")}<button type="button" class="demo-trigger" onclick={triggerToast}>Show toast</button
      >{:else if Part && (demo("popover") || demo("preview-card"))}<Part
        {...partProps}
        open={w.model}
        onClose={() => updateModel(false)}
        trigger={opener}>{w.slotText}</Part
      >{:else if Part && (demo("dialog") || demo("alert") || demo("drawer"))}{@render opener()}<Part
        {...partProps}
        open={w.model}
        onClose={() => updateModel(false)}
        onCancel={() => updateModel(false)}
        onConfirm={() => updateModel(false)}>{w.slotText}</Part
      >{:else if Part && demo("swipe-area")}<span class="text-xs text-muted-foreground"
        >Swipe inward from the {String(w.props.side)} edge</span
      ><Part {...partProps} onOpen={() => updateModel(true)} />{:else if Part && demo("drawer-indent")}<Part
        class="rounded-lg border border-border p-6">{w.slotText}</Part
      ><button type="button" class="demo-trigger absolute bottom-3" onclick={() => updateModel(true)}
        >Preview indent</button
      ><kit.DitherDrawer open={w.model as boolean} title="Nested drawer" onClose={() => updateModel(false)}
        >Drawer content</kit.DitherDrawer
      >{/if}
  </div>
{:else if widget.kind === "image"}
  <!-- Fills the frame. -->
  <div class="relative h-full w-full overflow-hidden rounded-md">
    {#key `${widget.src}-${widget.cell}-${widget.focusY}-${widget.fade}`}<DitherImage
        src={widget.src}
        alt={widget.alt}
        cell={widget.cell}
        focusY={widget.focusY}
        fade={widget.fade}
        class="h-full w-full"
      />{/key}
  </div>
{:else if widget.kind === "screen"}
  <ScreenRenderer screen={widget} {artboardId} />
{:else if widget.kind === "gradient"}
  <!-- Fills the frame. -->
  <div class="relative h-full w-full overflow-hidden rounded-md">
    {#key `${widget.from}-${widget.twoTone}-${widget.to}-${widget.direction}-${widget.cell}-${widget.opacity}-${JSON.stringify(widget.bloom)}`}<DitherGradient
        from={widget.from}
        to={widget.twoTone ? widget.to : "transparent"}
        direction={widget.direction}
        cell={widget.cell}
        opacity={widget.opacity}
        bloom={widget.bloom}
      />{/key}
  </div>
{/if}

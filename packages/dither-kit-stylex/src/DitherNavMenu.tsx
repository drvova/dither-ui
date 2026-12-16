// Generated from @dither-ui/kit/solid/DitherNavMenu.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, createSignal, For, mergeProps, on, onCleanup, onMount } from "solid-js"
import { paintNavUnderline } from "@dither-ui/kit/engine/navigation.ts"
import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import { cn } from "./lib"

import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  nav: { position: "relative" },
  row: { display: "flex", gap: "1rem" },
  canvas: {
    position: "absolute",
    bottom: "0px",
    height: "2px",
    transitionProperty: { default: "left, width", "@media (prefers-reduced-motion: reduce)": "none" },
    transitionTimingFunction: "var(--ease-pill)",
    transitionDuration: "var(--duration-pill)",
  },
  pb2: {
    paddingBottom: "0.5rem",
    fontSize: "12px",
    transitionProperty: "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
    transitionDuration: "150ms",
    boxShadow: { default: null, ":focus-visible": "0 0 0 calc(1px + 0px) var(--ring)" },
    outlineStyle: { default: null, ":focus-visible": "none" },
  },
  textForeground: { color: "var(--foreground)" },
  textMutedForeground: {
    color: {
      default: "var(--muted-foreground)",
      ":hover": { default: null, "@media (hover: hover)": "var(--foreground)" },
    },
  },
})

export type NavMenuItem = { label: string; href?: string }

export type DitherNavMenuProps = {
  /** @docs { label: string; href?: string }[] */
  items: NavMenuItem[]
  modelValue: string
  color?: PixelColor
  /** Its name as a landmark, apart from the page's other navigation. */
  label?: string
  onUpdateModelValue?: (value: string) => void
}

export default function DitherNavMenu(raw: DitherNavMenuProps) {
  const props = mergeProps({ color: "blue" as PixelColor, label: "Sections" }, raw)

  let list: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  const itemRefs: HTMLAnchorElement[] = []
  const [underline, setUnderline] = createSignal({ left: 0, width: 0 })

  function measure() {
    const active = itemRefs[props.items.findIndex((it) => it.label === props.modelValue)]
    if (!active) return
    setUnderline({ left: active.offsetLeft, width: active.offsetWidth })
    if (canvas) paintNavUnderline(canvas, active.offsetWidth, props.color)
  }

  let ro: ResizeObserver | null = null
  onMount(() => {
    requestAnimationFrame(() => {
      measure()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(measure)
        if (list) ro.observe(list)
      }
    })
    createEffect(
      on(
        () => [props.modelValue, props.items, props.color],
        () => queueMicrotask(measure),
        { defer: true },
      ),
    )
  })
  onCleanup(() => ro?.disconnect())

  return (
    <nav {...stylex.props(styles.nav)} aria-label={props.label}>
      <div ref={(el) => (list = el)} {...stylex.props(styles.row)}>
        <For each={props.items}>
          {(item, i) => (
            <a
              ref={(el) => (itemRefs[i()] = el)}
              href={item.href ?? "#"}
              aria-current={item.label === props.modelValue ? "page" : undefined}
              class={cn([
                styles.pb2,
                item.label === props.modelValue ? styles.textForeground : styles.textMutedForeground,
              ])}
              onClick={(e) => {
                e.preventDefault()
                props.onUpdateModelValue?.(item.label)
              }}
            >
              {item.label}
            </a>
          )}
        </For>
      </div>
      <canvas
        ref={(el) => (canvas = el)}
        aria-hidden="true"
        {...stylex.props(styles.canvas)}
        style={{
          left: underline().left + "px",
          width: underline().width + "px",
          "image-rendering": "pixelated",
        }}
      />
    </nav>
  )
}

// Generated from @dither-ui/kit/solid/ColorPicker.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, mergeProps } from "solid-js"
import {
  HUE_STRIP,
  hexDraft,
  hueHex,
  hueKey,
  pickerHsv,
  planeHex,
  planeKey,
  planePaint,
} from "@dither-ui/kit/engine/color-pick.ts"
import { hsvToHex } from "@dither-ui/kit/engine/palette.ts"
import { cn, type StyleProp } from "./lib"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  frame: {
    position: "relative",
    height: "9rem",
    width: "100%",
    cursor: "crosshair",
    touchAction: "none",
    borderRadius: "var(--radius)",
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: "var(--border)",
    outlineStyle: "none",
    boxShadow: { default: null, ":focus-visible": "0 0 0 calc(2px + 0px) var(--ring)" },
  },
  layer: {
    pointerEvents: "none",
    position: "absolute",
    width: "0.875rem",
    height: "0.875rem",
    translate: "calc(calc(1 / 2 * 100%) * -1) calc(calc(1 / 2 * 100%) * -1)",
    borderRadius: "calc(infinity * 1px)",
    borderStyle: "solid",
    borderWidth: "2px",
    borderColor: "#fff",
    boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  },
  frame2: {
    position: "relative",
    height: "1rem",
    width: "100%",
    cursor: "ew-resize",
    touchAction: "none",
    borderRadius: "calc(infinity * 1px)",
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: "var(--border)",
    outlineStyle: "none",
    boxShadow: { default: null, ":focus-visible": "0 0 0 calc(2px + 0px) var(--ring)" },
  },
  layer2: {
    pointerEvents: "none",
    position: "absolute",
    top: "calc(1 / 2 * 100%)",
    left: "0px",
    width: "0.875rem",
    height: "0.875rem",
    translate: "calc(calc(1 / 2 * 100%) * -1) calc(calc(1 / 2 * 100%) * -1)",
    borderRadius: "calc(infinity * 1px)",
    borderStyle: "solid",
    borderWidth: "2px",
    borderColor: "#fff",
    boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "12px",
    color: "var(--muted-foreground)",
  },
  input: {
    minHeight: "2rem",
    flex: "1",
    borderRadius: "0.25rem",
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: {
      default: "color-mix(in oklab, var(--border) 70%, transparent)",
      ":focus-visible": "var(--ring)",
    },
    backgroundColor: "transparent",
    paddingInline: "0.5rem",
    fontFamily: "var(--font-mono)",
    fontSize: "12.5px",
    color: "var(--foreground)",
    textTransform: "uppercase",
    outlineStyle: "none",
    transitionProperty: { default: null, "@media (prefers-reduced-motion: reduce)": "none" },
  },
  grid: { display: "grid", width: "15rem", gap: "0.5rem" },
  opacity40: { opacity: "40%" },
})

/** HSV color field: a saturation/value plane over the current hue, a hue
 * strip, and a hex readout input — pointer-driven, keyboard on the plane
 * (arrows nudge S/V). Model is the hex string. */
export type ColorPickerProps = {
  /** @docs string (hex, with onUpdateModelValue) */
  modelValue?: string
  disabled?: boolean
  class?: string
  xstyle?: StyleProp
  onUpdateModelValue?: (value: string) => void
}

export default function ColorPicker(raw: ColorPickerProps) {
  const props = mergeProps({ modelValue: "#5227FF", disabled: false }, raw)
  const emit = (value: string) => props.onUpdateModelValue?.(value)

  const hsv = createMemo(() => pickerHsv(props.modelValue))
  const hueColor = createMemo(() => hsvToHex(hsv()[0], 1, 1))
  const planeCursor = createMemo(() => ({ s: hsv()[1] * 100, v: hsv()[2] * 100 }))

  let planeEl: HTMLDivElement | undefined
  let hueEl: HTMLDivElement | undefined

  function fromPlane(e: PointerEvent) {
    const el = planeEl
    if (!el || props.disabled) return
    emit(planeHex(hsv()[0], e.clientX, e.clientY, el.getBoundingClientRect()))
  }

  function fromHue(e: PointerEvent) {
    const el = hueEl
    if (!el || props.disabled) return
    emit(hueHex(hsv(), e.clientX, el.getBoundingClientRect()))
  }

  function track(onMove: (e: PointerEvent) => void) {
    const stop = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", stop)
      window.removeEventListener("pointercancel", stop)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", stop)
    window.addEventListener("pointercancel", stop)
  }

  function onPlaneDown(e: PointerEvent) {
    e.preventDefault()
    if (props.disabled || e.button !== 0) return
    fromPlane(e)
    track(fromPlane)
  }

  function onHueDown(e: PointerEvent) {
    e.preventDefault()
    if (props.disabled || e.button !== 0) return
    fromHue(e)
    track(fromHue)
  }

  function onPlaneKeydown(e: KeyboardEvent) {
    if (props.disabled) return
    const next = planeKey(e, hsv())
    if (next === null) return
    e.preventDefault()
    emit(next)
  }

  function onHueKeydown(e: KeyboardEvent) {
    const next = hueKey(e, hsv())
    if (next === null) return
    e.preventDefault()
    emit(next)
  }

  function onHexInput(value: string) {
    const draft = hexDraft(value)
    if (draft !== null) emit(draft)
  }

  return (
    <div class={cn(styles.grid, props.disabled && styles.opacity40, props.xstyle, props.class)}>
      <div
        ref={(el) => (planeEl = el)}
        role="slider"
        tabindex="0"
        aria-label="Saturation and brightness"
        aria-valuetext={props.modelValue}
        aria-disabled={props.disabled || undefined}
        {...stylex.props(styles.frame)}
        style={{
          background: planePaint(hueColor()),
        }}
        onPointerDown={onPlaneDown}
        onKeyDown={onPlaneKeydown}
      >
        <span
          {...stylex.props(styles.layer)}
          style={{ left: `${planeCursor().s}%`, top: `${100 - planeCursor().v}%`, background: props.modelValue }}
        />
      </div>

      <div
        ref={(el) => (hueEl = el)}
        role="slider"
        tabindex="0"
        aria-label="Hue"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv()[0])}
        aria-disabled={props.disabled || undefined}
        {...stylex.props(styles.frame2)}
        style={{
          background: HUE_STRIP,
        }}
        onPointerDown={onHueDown}
        onKeyDown={onHueKeydown}
      >
        <span
          {...stylex.props(styles.layer2)}
          style={{ "margin-left": `${(hsv()[0] / 360) * 100}%`, background: hueColor() }}
        />
      </div>

      <label {...stylex.props(styles.label)}>
        Hex
        <input
          value={props.modelValue}
          disabled={props.disabled}
          spellcheck={false}
          {...stylex.props(styles.input)}
          onInput={(e) => onHexInput(e.currentTarget.value)}
        />
      </label>
    </div>
  )
}

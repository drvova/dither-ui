// The rules the Svelte layer reads from the engine, held here once, framework
// free: the controls' input rules, the keyboard paths, the text formatters,
// the gesture pulls, the effects' arithmetic and the stage's clock.

import { describe, expect, it } from "rstack/test"
import { formatPhone, indentCode, otpPaste, readHotkey, sanitizeCurrency, snapStep } from "../src/engine/control-input"
import { ratingKey } from "../src/engine/control-paint"
import { dissolveDelays, dockScale, gooOffset, WHEEL_ITEM, wheelIndex, wheelKey } from "../src/engine/effect-motion"
import { axisPull, pushSample, slideConfirms, slidePull, softPull, swipeAway } from "../src/engine/gesture"
import { stageState, stageStep, stageTime } from "../src/engine/keyframes"
import { tabKeys, toolbarKeys } from "../src/engine/keys"
import { scheduleAt, scheduleHours, scheduleNow, scheduleSpan, scheduleTime } from "../src/engine/schedule"
import { progressBand } from "../src/engine/surface-paint"
import { formatDuration, formatFileSize } from "../src/engine/text-format"
import { revealState } from "../src/engine/wipe"

const press = (key: string, mods: Partial<KeyboardEvent> = {}) => ({
  key,
  code: "",
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  repeat: false,
  ...mods,
})

describe("control input", () => {
  it("shapes a phone number as it is typed", () => {
    expect(formatPhone("415")).toBe("(415")
    expect(formatPhone("4155552")).toBe("(415) 555-2")
    expect(formatPhone("+1 415 555 26719")).toBe("(141) 555-5267")
  })
  it("keeps one dot and two decimals of money", () => {
    expect(sanitizeCurrency("$1,2a3.456.7")).toBe("123.45")
  })
  it("reads a shortcut, passing Tab and clearing on Escape", () => {
    expect(readHotkey(press("Tab"))).toEqual({ kind: "pass" })
    expect(readHotkey(press("Escape"))).toEqual({ kind: "clear" })
    expect(readHotkey(press("Shift", { shiftKey: true }))).toEqual({ kind: "hold" })
    expect(readHotkey(press("k", { ctrlKey: true, shiftKey: true }))).toEqual({ kind: "combo", combo: "Ctrl+Shift+K" })
    expect(readHotkey(press(" ", { altKey: true }))).toEqual({ kind: "combo", combo: "Alt+Space" })
  })
  it("indents and dedents a code field's caret line", () => {
    expect(indentCode("ab", 1, 1, false)).toEqual({ value: "a  b", start: 3, end: 3 })
    expect(indentCode("x\n  y", 5, 5, true)).toEqual({ value: "x\ny", start: 3, end: 3 })
  })
  it("takes a paste's digits for a one-time code", () => {
    expect(otpPaste("12-34 56 78", 6)).toBe("123456")
  })
  it("snaps to the step from its base and holds the bounds", () => {
    expect(snapStep(7, 5)).toBe(5)
    expect(snapStep(7, 5, 1)).toBe(6)
    expect(snapStep(99, 5, 0, 0, 20)).toBe(20)
  })
})

describe("keyboard paths", () => {
  it("rates by arrows, Home and End, held to 0..max", () => {
    expect(ratingKey("ArrowRight", 5, 5)).toBe(5)
    expect(ratingKey("ArrowDown", 0, 5)).toBe(0)
    expect(ratingKey("End", 2, 5)).toBe(5)
    expect(ratingKey("a", 2, 5)).toBeNull()
  })
  it("walks a tablist along its own axis, wrapping", () => {
    expect(tabKeys("ArrowRight", 2, 3, false)).toBe(0)
    expect(tabKeys("ArrowUp", 0, 3, true)).toBe(2)
    expect(tabKeys("ArrowDown", 0, 3, false)).toBeNull()
  })
  it("roves a toolbar, wrapping, Home and End to the ends", () => {
    expect(toolbarKeys("ArrowLeft", 0, 4)).toBe(3)
    expect(toolbarKeys("ArrowRight", 3, 4)).toBe(0)
    expect(toolbarKeys("End", 0, 4)).toBe(3)
    expect(toolbarKeys("Enter", 0, 4)).toBeNull()
  })
  it("turns a wheel by notches and pages", () => {
    expect(wheelKey("PageDown", 2, 10)).toBe(7)
    expect(wheelKey("ArrowUp", 0, 10)).toBe(-1)
    expect(wheelKey("Home", 4, 10)).toBe(0)
    expect(wheelIndex(WHEEL_ITEM * 2.6, 10)).toBe(3)
    expect(wheelIndex(WHEEL_ITEM * 40, 10)).toBe(9)
  })
})

describe("text formatters", () => {
  it("drops precision as a duration grows", () => {
    expect(formatDuration(500)).toBe("500ms")
    expect(formatDuration(125_000)).toBe("2m 5s")
    expect(formatDuration(90_000_000)).toBe("1d 1h")
  })
  it("prints a size in 1024s", () => {
    expect(formatFileSize(512, 1, "en-US")).toBe("512 B")
    expect(formatFileSize(1536, 1, "en-US")).toBe("1.5 KB")
    expect(formatFileSize(-1024 * 1024, 0, "en-US")).toBe("-1 MB")
  })
})

describe("gesture pulls", () => {
  it("keeps the last six samples", () => {
    const s: { t: number; p: number }[] = []
    for (let i = 0; i < 9; i++) pushSample(s, i, i * 2)
    expect(s.map((x) => x.t)).toEqual([3, 4, 5, 6, 7, 8])
  })
  it("holds a pull to its axis and rubber-bands past half again its threshold", () => {
    expect(axisPull(3, 4, "x")).toEqual([3, 0])
    expect(axisPull(3, 4, "both")).toEqual([3, 4])
    expect(softPull(50, 64)).toBe(50)
    const far = softPull(400, 64)
    expect(far).toBeGreaterThan(96)
    expect(far).toBeLessThan(400)
    expect(softPull(-400, 64)).toBe(-far)
  })
  it("holds a slide at its end and confirms there or on a flick", () => {
    expect(slidePull(500, 200)).toBe(200)
    expect(slidePull(-30, 200)).toBeLessThan(0)
    expect(slideConfirms(198, 200, [])).toBe(true)
    expect(slideConfirms(20, 200, [])).toBe(false)
    expect(
      slideConfirms(20, 200, [
        { t: 0, p: 0 },
        { t: 10, p: 30 },
      ]),
    ).toBe(true)
  })
  it("flies a card past half the deck, the way it went", () => {
    expect(swipeAway(100, [], 300)).toBeNull()
    expect(swipeAway(-200, [], 300)).toBe("left")
    expect(
      swipeAway(
        40,
        [
          { t: 0, p: 0 },
          { t: 10, p: 20 },
        ],
        300,
      ),
    ).toBe("right")
  })
})

describe("effects", () => {
  it("dissolves in a fixed order inside 300ms", () => {
    const d = dissolveDelays(60)
    expect(d).toHaveLength(60)
    expect(d).toEqual(dissolveDelays(60))
    expect(d.every((v) => v >= 0 && v < 300)).toBe(true)
    expect(dissolveDelays(0)).toHaveLength(1)
  })
  it("swells the dock's item under the pointer most", () => {
    expect(dockScale(0, 1.7, 80)).toBeCloseTo(1.7)
    expect(dockScale(1, 1.7, 80)).toBeLessThan(1.7)
    expect(dockScale(2, 1.7, 80)).toBeLessThan(dockScale(1, 1.7, 80))
  })
  it("spreads a gooey menu's items along its way only while open", () => {
    expect(gooOffset(1, false, "up", 52)).toBe("translate(0px, 0px)")
    expect(gooOffset(1, true, "up", 52)).toBe("translate(0px, -104px)")
    expect(gooOffset(0, true, "left", 52)).toBe("translate(-52px, 0px)")
  })
})

describe("surfaces", () => {
  it("places a day's hours and events in its window", () => {
    expect(scheduleAt(12, 8, 18)).toBe("40%")
    expect(scheduleAt(20, 8, 18)).toBe("100%")
    expect(scheduleHours(8.5, 11)).toEqual([9, 10, 11])
    expect(scheduleTime(9.5)).toBe("09:30")
    expect(scheduleNow(7, 8, 18)).toBeUndefined()
    expect(scheduleSpan(7, 10, 8, 18)).toBe("20%")
  })
  it("centres a still progress band and runs a live one across", () => {
    expect(progressBand(40, 0, true)).toBe(progressBand(40, 99_999, true))
    expect(progressBand(40, 0, false)).toBeLessThan(0)
  })
  it("wraps a stage's time in its duration and caps a frame's step", () => {
    expect(stageTime(5, null, 1, 2)).toBe(1)
    expect(stageTime(0, 3000, 2, undefined)).toBe(6)
    expect(stageStep(1000, 0, 0)).toBe(0)
    expect(stageStep(2000, 1000, 0)).toBe(0.1)
    expect(stageState(true, true, true)).toBe("still")
    expect(stageState(false, false, true)).toBe("directed")
    expect(revealState(1)).toBe("shown")
    expect(revealState(0.5)).toBe("playing")
  })
})

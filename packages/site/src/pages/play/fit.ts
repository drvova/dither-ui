// How the player shows a frame wider than its window: scaled down to fit,
// laid out and painted at its own size all the same; never scaled up.

/** The scale a frame `w` wide is shown at in a window `room` wide: down to
 * fit, never up. */
export const fitScale = (w: number, room: number) => (room > 0 && w > room ? room / w : 1)

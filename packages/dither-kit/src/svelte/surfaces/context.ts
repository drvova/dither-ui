// The contexts a family member shares with what nests inside it: the tabs
// with their panels, the stage with its layers. One key each, so a provider
// and its readers agree through a shared constant.

/** `DitherTabs`' context key: a `TabsContext` (`./props`). */
export const TABS = Symbol("dither-tabs")

/** `DitherStage`'s context key: a `StageContext` (`./props`), what its
 * layers read. */
export const STAGE = Symbol("dither-stage")

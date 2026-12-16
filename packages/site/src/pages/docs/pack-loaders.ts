// The docs' section packs as chunks of their own: a page loads only the
// pack it shows (its route's `load` asks for it), so moving to another
// family loads its chunk once. Which sections a pack holds lives in the one
// table, `DOCS` in `groups.ts`; this is the browser's half of it, the chunk
// each pack is (a table the build reads under Node cannot name them: its
// bundler would follow every chunk), held to that table's packs by the
// type, every pack once.
import type { Component } from "svelte"
import { type PackName, SECTIONS } from "@/pages/docs/groups"
import { packOf } from "@/pages/docs/packs"

/** Each pack's chunk. */
const PACK_LOADERS = {
  QuickStart: () => import("./overview/QuickStart.svelte"),
  PrimitivesDocs: () => import("./primitives/PrimitivesDocs.svelte"),
  TypographyDocs: () => import("./typography/TypographyDocs.svelte"),
  HandbookDocs: () => import("./handbook/HandbookDocs.svelte"),
  PageExamples: () => import("./examples/PageExamples.svelte"),
  AuthExamples: () => import("./examples/AuthExamples.svelte"),
  ProductExamples: () => import("./examples/ProductExamples.svelte"),
  SidebarExamples: () => import("./examples/SidebarExamples.svelte"),
  StatsExamples: () => import("./examples/StatsExamples.svelte"),
  TableExamples: () => import("./examples/TableExamples.svelte"),
  ChatExamples: () => import("./examples/ChatExamples.svelte"),
  NotificationsExamples: () => import("./examples/NotificationsExamples.svelte"),
  ChartDocs: () => import("./components/ChartDocs.svelte"),
  BasicsDocs: () => import("./components/BasicsDocs.svelte"),
  FormDocs: () => import("./components/FormDocs.svelte"),
  FieldDocs: () => import("./components/FieldDocs.svelte"),
  FormsDocs: () => import("./forms/FormsDocs.svelte"),
  SelectionDocs: () => import("./components/SelectionDocs.svelte"),
  FeedbackDocs: () => import("./components/FeedbackDocs.svelte"),
  StructureDocs: () => import("./components/StructureDocs.svelte"),
  LayoutDocs: () => import("./components/LayoutDocs.svelte"),
  MediaDocs: () => import("./components/MediaDocs.svelte"),
  OverlayDocs: () => import("./components/OverlayDocs.svelte"),
  SurfaceDocs: () => import("./components/SurfaceDocs.svelte"),
  NavigationDocs: () => import("./components/NavigationDocs.svelte"),
  BackgroundsDocs: () => import("./backgrounds/BackgroundsDocs.svelte"),
  TextDocs: () => import("./text/TextDocs.svelte"),
  AnimationsDocs: () => import("./animations/AnimationsDocs.svelte"),
  UtilsDocs: () => import("./utils/UtilsDocs.svelte"),
} satisfies Record<PackName, () => Promise<{ default: Component }>>

/** The pack a section is in, loaded; "" is the docs' front, which opens on
 * the first section. */
export async function loadPack(section: string): Promise<Component | undefined> {
  const name = packOf(section || (SECTIONS[0]?.id ?? ""))
  return name ? (await PACK_LOADERS[name]()).default : undefined
}

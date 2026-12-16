// One docs section per page (`/docs/<id>`), prerendered for every section
// the sidebar holds; an id no section has is an address nothing lives at,
// and gets the missing page with its 404. The section's pack is loaded with
// its route.
import { error } from "@sveltejs/kit"
import { loadPack } from "@/pages/docs/pack-loaders"
import { SECTION_IDS } from "@/pages/docs/pages"

export const entries = () => SECTION_IDS.map((section) => ({ section }))

export const load = async ({ params }: { params: { section: string } }) => {
  if (!SECTION_IDS.includes(params.section)) error(404, "No such section")
  return { section: params.section, pack: await loadPack(params.section) }
}

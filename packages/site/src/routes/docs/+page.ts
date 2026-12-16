// The docs' opening page: their front (the title, the kit's spec, the
// intro) over the first section, its pack loaded with the route.
import { loadPack } from "@/pages/docs/pack-loaders"

export const load = async () => ({ section: "", pack: await loadPack("") })

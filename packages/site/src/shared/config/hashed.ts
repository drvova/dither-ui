// The folders a build writes the files it names by their content into,
// under the site: SvelteKit's (its `appDir`, left at its default) and the
// site's own plugins' (the sprite, `shared/ui/sprite-file.ts`). The Studio's
// worker serves both from its cache (`app/offline.ts`).
export const APP_HASHED = "_app/immutable/"
export const SITE_HASHED = "_build/assets/"

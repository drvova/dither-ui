// The editor's framework-free surface: the document's one shape and the
// free canvas a frame lands on. The store, its history, its watcher and the
// view's steering are bound to Svelte's runes, each imported by its path
// (`model/store.svelte`, `model/history.svelte`, `model/watch.svelte`,
// `model/view`).
export { DOCUMENT_KEYS, type Group, parseDocument, type StudioDocument } from "./model/document"
export { boundsOf } from "./model/free"

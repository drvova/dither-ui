// A style written as the Solid layer writes one, an object of CSS
// properties in the order they apply, as the `style` attribute Svelte
// takes: the properties left undefined dropped, none at all no attribute.

export function styleOf(style: Record<string, string | number | undefined>): string | undefined {
  const text = Object.entries(style)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ")
  return text || undefined
}

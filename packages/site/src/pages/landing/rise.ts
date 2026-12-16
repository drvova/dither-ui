// The rise's count (`RiseWords.svelte`): how many words a headline rises
// as, what a `.rise-open` holder says it waits for (`--rise-words`).
export const wordsOf = (text: string) => text.split(" ").length

// Immutable array helpers: they never change the given array, they return a new one.
// React state must be replaced, not modified in place, otherwise React won't re-render.

/** Copy of `items` with the element at `index` replaced by `item`. */
export function replaceAt<T>(items: readonly T[], index: number, item: T): T[] {
  return items.map((current, i) => (i === index ? item : current))
}

/** Copy of `items` without the element at `index`. */
export function removeAt<T>(items: readonly T[], index: number): T[] {
  return items.filter((_, i) => i !== index)
}

/** Copy of `items` with the element moved from index `from` to index `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return [...items]
  const result = [...items]
  const [item] = result.splice(from, 1)
  result.splice(to, 0, item)
  return result
}

import { useEffect, useState } from 'react'

/**
 * Like useState, but the value is kept in localStorage and survives
 * page reloads and closing the tab.
 *
 * @param key localStorage key. Include a version (e.g. ":v1") and change it
 *   when the shape of the value changes, so old incompatible data is ignored.
 * @param initial Value used when nothing is stored yet (or it can't be read).
 */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored === null ? initial : (JSON.parse(stored) as T)
    } catch {
      return initial
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

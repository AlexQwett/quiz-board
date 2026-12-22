import { useEffect, useState } from 'react'
import { getMedia } from '../db'
import type { Id, MediaFile } from '../types'

export type MediaUrlState =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'ready'; url: string; name: string }

interface Loaded {
  mediaId: Id
  file: { url: string; name: string } | null
}

/**
 * Loads a media file from IndexedDB and gives a temporary `blob:` URL
 * for <img src> / <audio src>. The URL is released when it is no longer needed.
 *
 * @param load where to read the file from: game media by default,
 *   or e.g. getBreakImage for smoke break pictures. Pass a stable function
 *   (defined outside the component), not an inline arrow.
 */
export function useMediaUrl(
  mediaId: Id,
  load: (id: Id) => Promise<MediaFile | undefined> = getMedia,
): MediaUrlState {
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    let cancelled = false
    let url: string | null = null

    load(mediaId).then((file) => {
      if (cancelled) return
      if (file) {
        url = URL.createObjectURL(file.blob)
        setLoaded({ mediaId, file: { url, name: file.name } })
      } else {
        setLoaded({ mediaId, file: null })
      }
    })

    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [mediaId, load])

  // A result for a different (previous) mediaId means the new one is still loading.
  if (!loaded || loaded.mediaId !== mediaId) return { status: 'loading' }
  if (!loaded.file) return { status: 'missing' }
  return { status: 'ready', ...loaded.file }
}

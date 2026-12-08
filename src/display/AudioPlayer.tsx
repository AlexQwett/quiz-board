import { useEffect, useRef } from 'react'
import { useMediaUrl } from '../media/useMediaUrl'
import type { AudioStatus } from '../sync/channel'
import type { AudioState, Id } from '../types'

interface AudioPlayerProps {
  mediaId: Id
  /** Desired playback, controlled by the host. */
  audio: AudioState
  /** Tells the host what happened (started / blocked / ended). */
  onStatus: (status: AudioStatus, playId: number) => void
}

/**
 * Plays an audio file on the game screen (so the stream captures the sound).
 * Has no visible controls: the host controls it through `audio`.
 */
function AudioPlayer({ mediaId, audio, onStatus }: AudioPlayerProps) {
  const media = useMediaUrl(mediaId)
  const url = media.status === 'ready' ? media.url : null
  const elementRef = useRef<HTMLAudioElement>(null)
  const { playing, playId } = audio

  // Latest callback, so effects don't need to re-run when it changes.
  const onStatusRef = useRef(onStatus)
  useEffect(() => {
    onStatusRef.current = onStatus
  })

  // "Restart": a new playId means "from the beginning".
  useEffect(() => {
    const element = elementRef.current
    if (element) element.currentTime = 0
  }, [playId, url])

  // Play or pause according to the host.
  useEffect(() => {
    const element = elementRef.current
    if (!element || !url) return

    if (!playing) {
      element.pause()
      return
    }

    let retry: (() => void) | null = null

    function tryPlay() {
      element!
        .play()
        .then(() => onStatusRef.current('playing', playId))
        .catch((error: unknown) => {
          // Browsers block sound until the user clicks in this window once.
          if (error instanceof DOMException && error.name === 'NotAllowedError') {
            onStatusRef.current('blocked', playId)
            retry = () => tryPlay()
            window.addEventListener('pointerdown', retry, { once: true })
            window.addEventListener('keydown', retry, { once: true })
          } else {
            console.error('Audio playback failed', error)
          }
        })
    }

    tryPlay()
    return () => {
      if (retry) {
        window.removeEventListener('pointerdown', retry)
        window.removeEventListener('keydown', retry)
      }
    }
  }, [playing, playId, url])

  if (!url) return null
  return (
    <audio
      ref={elementRef}
      src={url}
      preload="auto"
      onEnded={() => onStatusRef.current('ended', playId)}
    />
  )
}

export default AudioPlayer

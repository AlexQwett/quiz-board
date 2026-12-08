import { useCallback, useEffect, useRef, useState } from 'react'
import { openChannel, type DisplayMessage, type SyncChannel, type SyncState } from './channel'

/**
 * Host side: sends `state` to the display whenever it changes,
 * and answers 'request-state' from a display that has just opened.
 * Other messages from the display (e.g. audio status) go to `onDisplayMessage`.
 */
export function useHostSync(
  state: SyncState,
  onDisplayMessage?: (message: DisplayMessage) => void,
): void {
  const channelRef = useRef<SyncChannel | null>(null)
  // Latest values, readable from the message handler without reopening the channel.
  const stateRef = useRef(state)
  const handlerRef = useRef(onDisplayMessage)

  useEffect(() => {
    handlerRef.current = onDisplayMessage
  })

  useEffect(() => {
    const channel = openChannel((message) => {
      if (message.type === 'request-state') {
        channel.send({ type: 'state', state: stateRef.current })
      } else if (message.type === 'audio-status') {
        handlerRef.current?.(message)
      }
    })
    channelRef.current = channel
    return () => {
      channel.close()
      channelRef.current = null
    }
  }, [])

  useEffect(() => {
    stateRef.current = state
    channelRef.current?.send({ type: 'state', state })
  }, [state])
}

/**
 * Display side: the latest state received from the host, and a function to
 * send messages to the host. On open asks the host for the current state.
 */
export function useDisplaySync(): {
  state: SyncState
  send: (message: DisplayMessage) => void
} {
  const [state, setState] = useState<SyncState>(null)
  const channelRef = useRef<SyncChannel | null>(null)

  useEffect(() => {
    const channel = openChannel((message) => {
      if (message.type === 'state') setState(message.state)
    })
    channelRef.current = channel
    channel.send({ type: 'request-state' })
    return () => {
      channel.close()
      channelRef.current = null
    }
  }, [])

  // Stable function (same on every render), safe to pass down to components.
  const send = useCallback((message: DisplayMessage) => {
    channelRef.current?.send(message)
  }, [])

  return { state, send }
}

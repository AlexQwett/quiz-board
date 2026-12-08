import { useEffect, useRef, useState } from 'react'
import { openChannel, type SyncState, type SyncChannel } from './channel'

/**
 * Host side: sends `state` to the display whenever it changes,
 * and answers 'request-state' from a display that has just opened.
 */
export function useHostSync(state: SyncState): void {
  const channelRef = useRef<SyncChannel | null>(null)
  // Latest state, readable from the message handler without reopening the channel.
  const stateRef = useRef(state)

  useEffect(() => {
    const channel = openChannel((message) => {
      if (message.type === 'request-state') {
        channel.send({ type: 'state', state: stateRef.current })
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
 * Display side: returns the latest state received from the host.
 * On open asks the host for the current state.
 */
export function useDisplaySync(): SyncState {
  const [state, setState] = useState<SyncState>(null)

  useEffect(() => {
    const channel = openChannel((message) => {
      if (message.type === 'state') setState(message.state)
    })
    channel.send({ type: 'request-state' })
    return () => channel.close()
  }, [])

  return state
}

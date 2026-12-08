// Sync between the host window (/host) and the game screen (/display).
//
// The host is the single source of truth: after every change it sends the
// whole state the display needs (a snapshot, not individual commands).
// A display that opens later asks for the current snapshot with 'request-state'.
// Media is not sent: both windows share IndexedDB and load files by mediaId.

const CHANNEL_NAME = 'quiz-board'

/**
 * What the game screen shows.
 * TEMPORARY for stage 2: will be replaced by the real game state in stage 3.
 */
export type DisplayState =
  | { screen: 'idle' }
  | { screen: 'message'; text: string }

export type SyncMessage =
  /** host -> display: the current state */
  | { type: 'state'; state: DisplayState }
  /** display -> host: "send me the current state" */
  | { type: 'request-state' }

export interface SyncChannel {
  send: (message: SyncMessage) => void
  close: () => void
}

/**
 * Opens the channel. Messages from other windows of this app go to onMessage;
 * a window never receives its own messages.
 */
export function openChannel(onMessage: (message: SyncMessage) => void): SyncChannel {
  const channel = new BroadcastChannel(CHANNEL_NAME)
  // Messages come only from our own app (same origin), so we trust their shape.
  channel.onmessage = (event: MessageEvent<SyncMessage>) => onMessage(event.data)
  return {
    send: (message) => channel.postMessage(message),
    close: () => channel.close(),
  }
}

// Sync between the host window (/host) and the game screen (/display).
//
// The host is the single source of truth: after every change it sends the
// whole game session (a snapshot, not individual commands).
// A display that opens later asks for the current snapshot with 'request-state'.
// Media is not sent: both windows share IndexedDB and load files by mediaId.

import type { GameSession } from '../types'

const CHANNEL_NAME = 'quiz-board'

/** What the host shares: the current game session, or null when no game is chosen. */
export type SyncState = GameSession | null

/**
 * What happened to the audio on the display:
 * playing - started; blocked - the browser refused to play (needs a click in the
 * display window); ended - played to the end.
 */
export type AudioStatus = 'playing' | 'blocked' | 'ended'

export type SyncMessage =
  /** host -> display: the current state */
  | { type: 'state'; state: SyncState }
  /** display -> host: "send me the current state" */
  | { type: 'request-state' }
  /** display -> host: audio playback report (for the playback with this playId) */
  | { type: 'audio-status'; status: AudioStatus; playId: number }

/** Messages the display sends to the host. */
export type DisplayMessage = Extract<SyncMessage, { type: 'request-state' | 'audio-status' }>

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

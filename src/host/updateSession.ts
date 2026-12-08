import type { GameSession } from '../types'

/**
 * How host components change the session: they pass an action from
 * src/game/session.ts, e.g. update((s) => addParticipant(s, name)).
 */
export type UpdateSession = (action: (session: GameSession) => GameSession) => void

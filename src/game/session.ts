// Game rules as pure functions: each action takes the current session and
// returns a new one, never changing the given object.
// If an action is not allowed right now, the session is returned unchanged.
// See SPEC.md, section 3.

import type {
  AnswerResult,
  Category,
  Game,
  GameSession,
  Id,
  Participant,
  Question,
  Round,
} from '../types'

// ---------- Queries ----------

export function currentRound(session: GameSession): Round | undefined {
  return session.game.rounds[session.roundIndex]
}

/** Finds a question in the current round. */
export function findQuestion(session: GameSession, questionId: Id): Question | undefined {
  return currentRound(session)
    ?.categories.flatMap((category) => category.questions)
    .find((question) => question.id === questionId)
}

/** The category of the current round that contains the question. */
export function findCategoryOf(session: GameSession, questionId: Id): Category | undefined {
  return currentRound(session)?.categories.find((category) =>
    category.questions.some((question) => question.id === questionId),
  )
}

/** Points a question is worth in the given round: base points × round multiplier. */
export function questionValue(question: Question, round: Round): number {
  return question.points * round.multiplier
}

export function isPlayed(session: GameSession, questionId: Id): boolean {
  return session.playedQuestionIds.includes(questionId)
}

/** True when every question of the current round has been played. */
export function isRoundComplete(session: GameSession): boolean {
  const round = currentRound(session)
  if (!round) return true
  return round.categories.every((category) =>
    category.questions.every((question) => isPlayed(session, question.id)),
  )
}

export function isLastRound(session: GameSession): boolean {
  return session.roundIndex >= session.game.rounds.length - 1
}

// ---------- Setup (lobby) ----------

/** New session in the lobby. The game is copied, so later edits don't affect it. */
export function createSession(game: Game): GameSession {
  return {
    game: structuredClone(game),
    participants: [],
    roundIndex: 0,
    playedQuestionIds: [],
    activeParticipantId: null,
    phase: { type: 'lobby' },
    paused: false,
  }
}

/** Participants can be added only before the start. */
export function addParticipant(session: GameSession, name: string): GameSession {
  const trimmed = name.trim()
  if (session.phase.type !== 'lobby' || trimmed === '') return session
  const participant: Participant = { id: crypto.randomUUID(), name: trimmed, score: 0 }
  return { ...session, participants: [...session.participants, participant] }
}

export function removeParticipant(session: GameSession, participantId: Id): GameSession {
  if (session.phase.type !== 'lobby') return session
  return {
    ...session,
    participants: session.participants.filter((p) => p.id !== participantId),
  }
}

/** Needs at least one participant and one round. */
export function startGame(session: GameSession): GameSession {
  if (
    session.phase.type !== 'lobby' ||
    session.participants.length === 0 ||
    session.game.rounds.length === 0
  ) {
    return session
  }
  return { ...session, roundIndex: 0, phase: { type: 'round-intro' } }
}

// ---------- Playing ----------

/** From the round splash to the board. */
export function showBoard(session: GameSession): GameSession {
  if (session.paused || session.phase.type !== 'round-intro') return session
  return { ...session, phase: { type: 'board' } }
}

export function openQuestion(session: GameSession, questionId: Id): GameSession {
  if (
    session.paused ||
    session.phase.type !== 'board' ||
    !findQuestion(session, questionId) ||
    isPlayed(session, questionId)
  ) {
    return session
  }
  return {
    ...session,
    phase: { type: 'question', questionId, answerShown: false, results: [] },
  }
}

/**
 * Correct: +value, the participant becomes active, no more answers accepted.
 * Wrong: -value, the question stays open for others.
 * Each participant can answer a question only once.
 */
export function markAnswer(
  session: GameSession,
  participantId: Id,
  correct: boolean,
): GameSession {
  const { phase } = session
  if (session.paused || phase.type !== 'question') return session

  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const alreadyAnswered = phase.results.some((r) => r.participantId === participantId)
  const someoneCorrect = phase.results.some((r) => r.correct)
  const participantExists = session.participants.some((p) => p.id === participantId)
  if (!round || !question || alreadyAnswered || someoneCorrect || !participantExists) {
    return session
  }

  const value = questionValue(question, round)
  const result: AnswerResult = { participantId, correct, points: correct ? value : -value }

  return {
    ...session,
    participants: session.participants.map((p) =>
      p.id === participantId ? { ...p, score: p.score + result.points } : p,
    ),
    activeParticipantId: correct ? participantId : session.activeParticipantId,
    phase: { ...phase, results: [...phase.results, result] },
  }
}

export function showAnswer(session: GameSession): GameSession {
  if (session.paused || session.phase.type !== 'question') return session
  return { ...session, phase: { ...session.phase, answerShown: true } }
}

/** Closes the question (even if nobody answered); its cell disappears from the board. */
export function closeQuestion(session: GameSession): GameSession {
  const { phase } = session
  if (session.paused || phase.type !== 'question') return session
  return {
    ...session,
    playedQuestionIds: [...session.playedQuestionIds, phase.questionId],
    phase: { type: 'board' },
  }
}

/**
 * Back to the board as if the question was never opened (e.g. wrong cell clicked).
 * Allowed only while nobody has answered, so no points need to be reverted.
 */
export function cancelQuestion(session: GameSession): GameSession {
  const { phase } = session
  if (session.paused || phase.type !== 'question' || phase.results.length > 0) {
    return session
  }
  return { ...session, phase: { type: 'board' } }
}

/** Next round's splash, or the final screen after the last round. */
export function nextRound(session: GameSession): GameSession {
  if (session.paused || session.phase.type !== 'board') return session
  if (isLastRound(session)) {
    return { ...session, phase: { type: 'finished' } }
  }
  return { ...session, roundIndex: session.roundIndex + 1, phase: { type: 'round-intro' } }
}

// ---------- Host controls, allowed at any time (also during pause) ----------

export function togglePause(session: GameSession): GameSession {
  if (session.phase.type === 'lobby' || session.phase.type === 'finished') return session
  return { ...session, paused: !session.paused }
}

/** Manually choose who picks the next question (null = nobody highlighted). */
export function setActiveParticipant(session: GameSession, participantId: Id | null): GameSession {
  if (participantId !== null && !session.participants.some((p) => p.id === participantId)) {
    return session
  }
  return { ...session, activeParticipantId: participantId }
}

/** Manual score correction by the host, e.g. +100 or -50. */
export function adjustScore(session: GameSession, participantId: Id, delta: number): GameSession {
  if (!Number.isFinite(delta) || delta === 0) return session
  return {
    ...session,
    participants: session.participants.map((p) =>
      p.id === participantId ? { ...p, score: p.score + delta } : p,
    ),
  }
}

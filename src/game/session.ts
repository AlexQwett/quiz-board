// Game rules as pure functions: each action takes the current session and
// returns a new one, never changing the given object.
// If an action is not allowed right now, the session is returned unchanged.
// See SPEC.md, section 3.

import type {
  AnswerResult,
  AudioContent,
  Category,
  Game,
  GameSession,
  Id,
  Participant,
  PauseState,
  Question,
  Round,
  ThemeId,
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

/** Pause or smoke break: game actions are blocked. */
export function isPaused(session: GameSession): boolean {
  return session.pause !== null
}

export function isLastRound(session: GameSession): boolean {
  return session.roundIndex >= session.game.rounds.length - 1
}

/**
 * Whether the open question is visible to players. A special question is
 * hidden behind its splash until the host chooses who answers.
 */
export function isQuestionRevealed(session: GameSession): boolean {
  const { phase } = session
  if (phase.type !== 'question') return false
  return phase.special === null || phase.special.responder !== null
}

/**
 * The audio the host currently controls: the answer's audio once the answer
 * is shown, otherwise the question's audio. Undefined if there is none
 * or the question is not revealed yet.
 */
export function activeAudio(session: GameSession): AudioContent | undefined {
  const { phase } = session
  if (phase.type !== 'question' || !isQuestionRevealed(session)) return undefined
  const question = findQuestion(session, phase.questionId)
  if (!question) return undefined
  if (phase.answerShown && question.answer.type === 'audio') return question.answer
  if (question.question.type === 'audio') return question.question
  return undefined
}

/**
 * Who names the time in the movie: the chosen responder of a special question,
 * otherwise the active participant. Undefined if nobody is chosen.
 */
export function timingChooser(session: GameSession): Participant | undefined {
  const { phase } = session
  const responder = phase.type === 'question' ? phase.special?.responder : null
  const id = responder?.participantId ?? session.activeParticipantId
  return session.participants.find((p) => p.id === id)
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
    pause: null,
    theme: 'classic',
  }
}

/** The theme of the game screen is chosen before the start. */
export function setTheme(session: GameSession, theme: ThemeId): GameSession {
  if (session.phase.type !== 'lobby') return session
  return { ...session, theme }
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
  return { ...session, roundIndex: 0, phase: { type: 'round-intro', categoryIndex: null } }
}

// ---------- Playing ----------

/** Next step of the round intro: round title -> each category -> board. */
export function advanceIntro(session: GameSession): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'round-intro') return session
  const nextIndex = phase.categoryIndex === null ? 0 : phase.categoryIndex + 1
  const categoryCount = currentRound(session)?.categories.length ?? 0
  if (nextIndex >= categoryCount) return showBoard(session)
  return { ...session, phase: { type: 'round-intro', categoryIndex: nextIndex } }
}

/** From the round intro to the board, skipping the remaining categories. */
export function showBoard(session: GameSession): GameSession {
  if (isPaused(session) || session.phase.type !== 'round-intro') return session
  return { ...session, phase: { type: 'board' } }
}

export function openQuestion(session: GameSession, questionId: Id): GameSession {
  const question = findQuestion(session, questionId)
  if (
    isPaused(session) ||
    session.phase.type !== 'board' ||
    !question ||
    isPlayed(session, questionId)
  ) {
    return session
  }
  const { specialType } = question
  return {
    ...session,
    phase: {
      type: 'question',
      questionId,
      answerShown: false,
      results: [],
      // Audio starts only when the host presses "play".
      audio: { playing: false, playId: 0 },
      special: specialType === 'normal' ? null : { type: specialType, responder: null },
      frameId: null,
    },
  }
}

/**
 * Special question: the host chooses who answers (the auction winner with
 * their bid, or whom the question is transferred to). This reveals the question.
 * @param bid Auction only: the winner's bid, a whole number > 0 (no other limits).
 */
export function setResponder(session: GameSession, participantId: Id, bid?: number): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'question' || !phase.special || phase.special.responder) {
    return session
  }
  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const participantExists = session.participants.some((p) => p.id === participantId)
  if (!round || !question || !participantExists) return session

  let stake: number
  if (phase.special.type === 'auction') {
    if (bid === undefined || !Number.isInteger(bid) || bid <= 0) return session
    stake = bid
  } else {
    stake = questionValue(question, round)
  }

  return {
    ...session,
    phase: { ...phase, special: { ...phase.special, responder: { participantId, stake } } },
  }
}

/**
 * Normal question:
 *   correct: +value, the participant becomes active, no more answers accepted;
 *   wrong: -value, the question stays open; anyone (including the same participant)
 *   can answer again, and each wrong answer costs -value again.
 * Special question: only the chosen responder, only one attempt, +/- stake.
 */
export function markAnswer(
  session: GameSession,
  participantId: Id,
  correct: boolean,
): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'question') return session

  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const someoneCorrect = phase.results.some((r) => r.correct)
  const participantExists = session.participants.some((p) => p.id === participantId)
  if (!round || !question || someoneCorrect || !participantExists) {
    return session
  }

  let value: number
  if (phase.special) {
    const { responder } = phase.special
    if (!responder || responder.participantId !== participantId || phase.results.length > 0) {
      return session
    }
    value = responder.stake
  } else {
    value = questionValue(question, round)
  }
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

/** Shows the answer. Stops the sound; the answer's audio (if any) will start from the beginning. */
export function showAnswer(session: GameSession): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'question' || !isQuestionRevealed(session)) return session
  return {
    ...session,
    phase: {
      ...phase,
      answerShown: true,
      audio: { playing: false, playId: phase.audio.playId + 1 },
    },
  }
}

/** Shows a movie frame to players, or replaces the one already shown. */
export function showFrame(session: GameSession, frameId: Id): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'question' || !isQuestionRevealed(session)) return session
  if (findQuestion(session, phase.questionId)?.question.type !== 'frame') return session
  return { ...session, phase: { ...phase, frameId } }
}

// ---------- Audio ----------

export function playAudio(session: GameSession): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'question' || !activeAudio(session)) return session
  return { ...session, phase: { ...phase, audio: { ...phase.audio, playing: true } } }
}

export function pauseAudio(session: GameSession): GameSession {
  const { phase } = session
  if (phase.type !== 'question') return session
  return { ...session, phase: { ...phase, audio: { ...phase.audio, playing: false } } }
}

/** Plays the audio again from the beginning. */
export function restartAudio(session: GameSession): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'question' || !activeAudio(session)) return session
  return {
    ...session,
    phase: { ...phase, audio: { playing: true, playId: phase.audio.playId + 1 } },
  }
}

/**
 * The display reports that the audio finished. Ignored if it is about an older
 * playback (the host has restarted it since).
 */
export function audioEnded(session: GameSession, playId: number): GameSession {
  const { phase } = session
  if (phase.type !== 'question' || phase.audio.playId !== playId) return session
  return pauseAudio(session)
}

/** Closes the question (even if nobody answered); its cell disappears from the board. */
export function closeQuestion(session: GameSession): GameSession {
  const { phase } = session
  if (isPaused(session) || phase.type !== 'question') return session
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
  if (isPaused(session) || phase.type !== 'question' || phase.results.length > 0) {
    return session
  }
  return { ...session, phase: { type: 'board' } }
}

/** Next round's splash, or the final screen after the last round. */
export function nextRound(session: GameSession): GameSession {
  if (isPaused(session) || session.phase.type !== 'board') return session
  if (isLastRound(session)) {
    return { ...session, phase: { type: 'finished' } }
  }
  return { ...session, roundIndex: session.roundIndex + 1, phase: { type: 'round-intro', categoryIndex: null } }
}

// ---------- Host controls, allowed at any time (also during pause) ----------

/**
 * Stops the game with a "Пауза" or "Перекур" splash, or changes the picture
 * of a running smoke break. Also stops the sound.
 * The random picture is chosen by the caller, so this function stays pure.
 */
export function startPause(session: GameSession, pause: PauseState): GameSession {
  if (session.phase.type === 'lobby' || session.phase.type === 'finished') return session
  return pauseAudio({ ...session, pause })
}

/** The game goes on. */
export function resume(session: GameSession): GameSession {
  return { ...session, pause: null }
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

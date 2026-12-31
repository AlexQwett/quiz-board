// Game data model. See SPEC.md, section 2.
//
// A game is stored as one nested object: Game -> rounds -> categories -> questions.
// The order of rounds, categories and questions is their position in the array.
// Media files are stored separately (see MediaFile) and referenced by id.

/** Unique identifier (generated with crypto.randomUUID()). */
export type Id = string

// ---------- Content of a question or an answer ----------

export type ContentType = 'text' | 'image' | 'audio' | 'frame'

export interface TextContent {
  type: 'text'
  text: string
}

export interface ImageContent {
  type: 'image'
  mediaId: Id
  /** Optional caption shown together with the image. */
  text?: string
}

export interface AudioContent {
  type: 'audio'
  mediaId: Id
  /** Optional caption shown while the audio plays. */
  text?: string
}

/**
 * A movie frame added by the host during the game: a player names a time,
 * the host pastes a screenshot of the movie at that time. Questions only.
 */
export interface FrameContent {
  type: 'frame'
  /** Optional prompt, e.g. "Назвіть таймінг від 0:00 до 1:52:00". */
  text?: string
}

/**
 * What is shown as a question or as an answer.
 * The `type` field tells which variant it is, so TypeScript knows
 * that e.g. an image always has a `mediaId`.
 */
export type Content = TextContent | ImageContent | AudioContent | FrameContent

// ---------- Game structure ----------

/** How a question is played. See SPEC.md, section 3 ("Особливі питання"). */
export type SpecialType = 'normal' | 'auction' | 'transfer'

export interface Question {
  id: Id
  /** Base points, set manually. Multiplied by the round multiplier in play. */
  points: number
  question: Content
  answer: Content
  specialType: SpecialType
}

export interface Category {
  id: Id
  title: string
  questions: Question[]
}

export interface Round {
  id: Id
  title: string
  /** Points multiplier for this round, e.g. 1 or 2. */
  multiplier: number
  categories: Category[]
  // specialSettings: postponed until the special-question mechanism is agreed (stage 5).
}

/**
 * A question of the final, played after the last round. Every participant with
 * a positive score bets on it, so it has no points of its own.
 */
export interface FinalQuestion {
  id: Id
  /** Shown to players before they bet. */
  topic: string
  /** Any content except 'frame' (same for the answer). */
  question: Content
  answer: Content
}

export interface Game {
  id: Id
  title: string
  rounds: Round[]
  /** Played one after another. Missing or empty = the game has no final. */
  finalQuestions?: FinalQuestion[]
}

// ---------- Media ----------

/** A media file stored in IndexedDB, referenced by `mediaId`. */
export interface MediaFile {
  id: Id
  /** Original file name, e.g. "song.mp3". */
  name: string
  /** File contents. The MIME type is available as `blob.type`. */
  blob: Blob
}

// ---------- Participants ----------

/** A player or a team: the game does not distinguish between them. */
export interface Participant {
  id: Id
  name: string
  /** Optional avatar image (a MediaFile id). */
  avatarMediaId?: Id
  /** Current score. Can be negative. */
  score: number
}

// ---------- Game session (a game being played) ----------
// Owned by the host window, saved in localStorage, sent to the display.
// See SPEC.md, sections 1-3.

/** Result of one participant's attempt at the current question. */
export interface AnswerResult {
  participantId: Id
  correct: boolean
  /** Points applied to the score, with sign and round multiplier: +200 or -200. */
  points: number
}

/**
 * Playback of the current audio (question's, or answer's after it is shown).
 * The display plays the sound; the host controls it through this state.
 */
export interface AudioState {
  playing: boolean
  /** Increased by "restart": the display seeks back to the beginning. */
  playId: number
}

/**
 * A special question (auction / transfer) being played.
 * Until the host chooses who answers, the display shows a splash, not the question.
 */
export interface SpecialState {
  type: Exclude<SpecialType, 'normal'>
  /**
   * Who answers and how many points are at stake:
   * auction - the winner's bid (no multiplier); transfer - question value with multiplier.
   * null = not chosen yet.
   */
  responder: { participantId: Id; stake: number } | null
}

/** A participant's bet on the current final question. */
export interface FinalBet {
  participantId: Id
  /** Whole number from 1 to the participant's score; the round multiplier is not applied. */
  stake: number
}

/** What is happening in the game right now. */
export type Phase =
  /** Adding participants; the game has not started. */
  | { type: 'lobby' }
  /**
   * Presentation of the round: its title (categoryIndex: null), then its
   * categories one by one (categoryIndex: position in round.categories).
   */
  | { type: 'round-intro'; categoryIndex: number | null }
  /** The board of the current round; a question is being chosen. */
  | { type: 'board' }
  /** A question is open. */
  | {
      type: 'question'
      questionId: Id
      answerShown: boolean
      /** All answer attempts, in order. A participant may have several wrong ones; at most one correct, always last. */
      results: AnswerResult[]
      audio: AudioState
      /** null for a normal question. */
      special: SpecialState | null
      /** Movie frame shown to players (a file from the frames table); null = not shown yet. */
      frameId: Id | null
    }
  /** The final: its questions are played one after another (game.finalQuestions). */
  | {
      type: 'final'
      questionIndex: number
      /** betting - players see only the topic; question - bets are closed, the question is shown. */
      stage: 'betting' | 'question'
      bets: FinalBet[]
      answerShown: boolean
      /** One attempt per participant who made a bet. */
      results: AnswerResult[]
      audio: AudioState
    }
  /** The game is over; final scores. */
  | { type: 'finished' }

/**
 * The game is stopped; a splash covers the game screen.
 * pause - "Пауза"; smoke-break - "Перекур" with a funny picture
 * (imageId: a file from the breakImages table, null if there are none).
 */
export type PauseState = { type: 'pause' } | { type: 'smoke-break'; imageId: Id | null }

/** Look of the game screen (colours and decorations). See src/themes.ts. */
export type ThemeId = 'classic' | 'new-year'

export interface GameSession {
  /** Copy of the game taken at the start: editing the game later does not affect it. */
  game: Game
  participants: Participant[]
  /** Index of the current round in game.rounds. */
  roundIndex: number
  /** Questions that were closed; their cells disappear from the board. */
  playedQuestionIds: Id[]
  /** Who chooses the next question (highlighted on the scoreboard). */
  activeParticipantId: Id | null
  phase: Phase
  /** Pause or smoke break shown over any phase; null = the game is running. */
  pause: PauseState | null
  /** Look of the game screen; chosen in the lobby. */
  theme: ThemeId
}

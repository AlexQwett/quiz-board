// Game data model. See SPEC.md, section 2.
//
// A game is stored as one nested object: Game -> rounds -> categories -> questions.
// The order of rounds, categories and questions is their position in the array.
// Media files are stored separately (see MediaFile) and referenced by id.

/** Unique identifier (generated with crypto.randomUUID()). */
export type Id = string

// ---------- Content of a question or an answer ----------

export type ContentType = 'text' | 'image' | 'audio'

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
 * What is shown as a question or as an answer.
 * The `type` field tells which variant it is, so TypeScript knows
 * that e.g. an image always has a `mediaId`.
 */
export type Content = TextContent | ImageContent | AudioContent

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

export interface Game {
  id: Id
  title: string
  rounds: Round[]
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

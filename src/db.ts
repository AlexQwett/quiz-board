// Browser storage (IndexedDB via Dexie). See SPEC.md, section 2.
//
// Tables:
//   games       - each game is stored whole, as one nested object;
//   media       - images and audio, referenced from games by `mediaId`;
//   breakImages - funny pictures for the "Перекур" splash, shared by all games
//                 (a separate table, so cleanupUnusedMedia doesn't touch them).
//   frames      - the movie frame shown in the current game; temporary, never exported.
//
// The rest of the app should use the functions below rather than `db` directly.

import Dexie, { type EntityTable } from 'dexie'
import type { Game, Id, MediaFile } from './types'

export const db = new Dexie('quiz-board') as Dexie & {
  games: EntityTable<Game, 'id'>
  media: EntityTable<MediaFile, 'id'>
  breakImages: EntityTable<MediaFile, 'id'>
  frames: EntityTable<MediaFile, 'id'>
}

// Schema: only the primary key ('id') and indexed fields are listed here,
// not every field of the object. To change the schema later, add db.version(2).
db.version(1).stores({
  games: 'id',
  media: 'id',
})
db.version(2).stores({
  breakImages: 'id',
})
db.version(3).stores({
  frames: 'id',
})

// ---------- Games ----------

/** All saved games, sorted by title. */
export async function listGames(): Promise<Game[]> {
  const games = await db.games.toArray()
  return games.sort((a, b) => a.title.localeCompare(b.title))
}

export function getGame(id: Id): Promise<Game | undefined> {
  return db.games.get(id)
}

/** Creates the game or overwrites the saved one with the same id. */
export async function saveGame(game: Game): Promise<void> {
  await db.games.put(game)
}

/** Deletes the game together with all media files it uses. */
export async function deleteGame(id: Id): Promise<void> {
  await db.transaction('rw', db.games, db.media, async () => {
    const game = await db.games.get(id)
    if (!game) return
    await db.media.bulkDelete(collectMediaIds(game))
    await db.games.delete(id)
  })
}

/** Ids of all media files referenced by the game's questions and answers, including the final. */
export function collectMediaIds(game: Game): Id[] {
  const roundQuestions = game.rounds.flatMap((round) =>
    round.categories.flatMap((category) => category.questions),
  )
  const ids: Id[] = []
  for (const question of [...roundQuestions, ...(game.finalQuestions ?? [])]) {
    for (const content of [question.question, question.answer]) {
      // Only images and audio have a file.
      if ('mediaId' in content) ids.push(content.mediaId)
    }
  }
  return ids
}

// ---------- Media ----------

/** Stores a file (e.g. from <input type="file">) and returns its new id. */
export async function saveMedia(file: File): Promise<Id> {
  const id = crypto.randomUUID()
  await db.media.put({ id, name: file.name, blob: file })
  return id
}

export function getMedia(id: Id): Promise<MediaFile | undefined> {
  return db.media.get(id)
}

export async function deleteMedia(id: Id): Promise<void> {
  await db.media.delete(id)
}

// ---------- Smoke break pictures ----------

export async function listBreakImages(): Promise<MediaFile[]> {
  const images = await db.breakImages.toArray()
  return images.sort((a, b) => a.name.localeCompare(b.name))
}

export async function addBreakImage(file: File): Promise<Id> {
  const id = crypto.randomUUID()
  await db.breakImages.put({ id, name: file.name, blob: file })
  return id
}

export function getBreakImage(id: Id): Promise<MediaFile | undefined> {
  return db.breakImages.get(id)
}

export async function deleteBreakImage(id: Id): Promise<void> {
  await db.breakImages.delete(id)
}

// ---------- Movie frames (added during the game) ----------

export async function addFrame(file: File): Promise<Id> {
  const id = crypto.randomUUID()
  await db.frames.put({ id, name: file.name, blob: file })
  return id
}

export function getFrame(id: Id): Promise<MediaFile | undefined> {
  return db.frames.get(id)
}

/** Deletes all frames except the one shown now (null = delete all). */
export async function deleteOtherFrames(currentId: Id | null): Promise<void> {
  await db.frames.filter((frame) => frame.id !== currentId).delete()
}

// ---------- Cleanup ----------

/**
 * Deletes media files that no game refers to (left after replacing a file,
 * deleting a question, etc.). Returns how many files were deleted.
 * Called when the editor's game list opens.
 */
export async function cleanupUnusedMedia(): Promise<number> {
  return db.transaction('rw', db.games, db.media, async () => {
    const games = await db.games.toArray()
    const used = new Set(games.flatMap((game) => collectMediaIds(game)))
    const allIds = await db.media.toCollection().primaryKeys()
    const unused = allIds.filter((id) => !used.has(id))
    await db.media.bulkDelete(unused)
    return unused.length
  })
}

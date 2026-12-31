// Game <-> .zip archive, without touching the database.
//
// Archive layout:
//   game.json   - manifest: format marker, version, the game, list of media files
//   media/<id><ext> - media files as they are (images/audio are already compressed)

import JSZip from 'jszip'
import { collectMediaIds } from '../db'
import type { Content, Game, Id, MediaFile } from '../types'
import { isGame } from './validateGame'

const FORMAT = 'quiz-board'
/**
 * Increase when the archive or game format changes (and handle old versions on import).
 * 2: added 'frame' questions.
 * 3: added optional finalQuestions.
 * Older files need no conversion.
 */
const VERSION = 3
const SUPPORTED_VERSIONS: readonly unknown[] = [1, 2, 3]
const MANIFEST_NAME = 'game.json'

interface MediaEntry {
  id: Id
  /** Original file name. */
  name: string
  /** MIME type, e.g. "image/png". */
  type: string
  /** Path inside the archive. */
  path: string
}

interface Manifest {
  format: typeof FORMAT
  version: number
  exportedAt: string
  game: Game
  media: MediaEntry[]
}

/** An error with a message that can be shown to the user as is. */
export class ArchiveError extends Error {}

/** File extension from a file name, e.g. "song.mp3" -> ".mp3" (or ""). */
function extensionOf(name: string): string {
  const match = /\.[a-z0-9]{1,5}$/i.exec(name)
  return match ? match[0].toLowerCase() : ''
}

/** A safe file name for the archive, from the game title. */
export function archiveFileName(game: Game): string {
  const base = game.title.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'game'
  return `${base}.zip`
}

export async function buildArchive(game: Game, mediaFiles: MediaFile[]): Promise<Blob> {
  const zip = new JSZip()
  const media: MediaEntry[] = mediaFiles.map((file) => ({
    id: file.id,
    name: file.name,
    type: file.blob.type,
    path: `media/${file.id}${extensionOf(file.name)}`,
  }))

  for (const [index, entry] of media.entries()) {
    // STORE = no compression: media is already compressed.
    zip.file(entry.path, mediaFiles[index].blob, { compression: 'STORE' })
  }

  const manifest: Manifest = {
    format: FORMAT,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    game,
    media,
  }
  zip.file(MANIFEST_NAME, JSON.stringify(manifest, null, 2), { compression: 'DEFLATE' })

  return zip.generateAsync({ type: 'blob' })
}

function isMediaEntry(value: unknown): value is MediaEntry {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.type === 'string' &&
    typeof v.path === 'string'
  )
}

/** Replaces media ids in a question/answer according to `idMap`. */
function remapContent(content: Content, idMap: Map<Id, Id>): Content {
  if (!('mediaId' in content)) return content
  return { ...content, mediaId: idMap.get(content.mediaId) ?? content.mediaId }
}

/** Replaces media ids in both the question and the answer. */
function remapQuestion<T extends { question: Content; answer: Content }>(
  item: T,
  idMap: Map<Id, Id>,
): T {
  return {
    ...item,
    question: remapContent(item.question, idMap),
    answer: remapContent(item.answer, idMap),
  }
}

/**
 * Reads an archive and returns a game ready to be saved as a NEW game:
 * the game and every media file get new ids, so nothing existing is overwritten.
 * Throws ArchiveError with a user-readable message if the file is not valid.
 */
export async function parseArchive(file: Blob): Promise<{ game: Game; media: MediaFile[] }> {
  let zip: JSZip
  try {
    zip = await JSZip.loadAsync(file)
  } catch {
    throw new ArchiveError('Це не zip-архів або файл пошкоджено.')
  }

  const manifestFile = zip.file(MANIFEST_NAME)
  if (!manifestFile) throw new ArchiveError('В архіві немає game.json — це не гра Quiz Board.')

  let manifest: unknown
  try {
    manifest = JSON.parse(await manifestFile.async('string'))
  } catch {
    throw new ArchiveError('game.json пошкоджено.')
  }

  if (typeof manifest !== 'object' || manifest === null) {
    throw new ArchiveError('game.json має неправильний формат.')
  }
  const m = manifest as Record<string, unknown>
  if (m.format !== FORMAT) throw new ArchiveError('Це не гра Quiz Board.')
  if (!SUPPORTED_VERSIONS.includes(m.version)) {
    throw new ArchiveError(`Непідтримувана версія файлу: ${String(m.version)}.`)
  }
  if (!isGame(m.game)) throw new ArchiveError('Дані гри пошкоджено або неповні.')
  if (!Array.isArray(m.media) || !m.media.every(isMediaEntry)) {
    throw new ArchiveError('Список медіафайлів пошкоджено.')
  }
  const game = m.game
  const entries = m.media

  // Every referenced media file must be in the archive.
  const entryById = new Map(entries.map((e) => [e.id, e]))
  for (const mediaId of new Set(collectMediaIds(game))) {
    const entry = entryById.get(mediaId)
    if (!entry || !zip.file(entry.path)) {
      throw new ArchiveError('В архіві бракує медіафайлу, на який посилається гра.')
    }
  }

  // New ids for media and for the game.
  const idMap = new Map<Id, Id>()
  const media: MediaFile[] = []
  for (const entry of entries) {
    const zipped = zip.file(entry.path)
    if (!zipped) continue // listed but unused and missing: skip
    const data = await zipped.async('blob')
    const newId = crypto.randomUUID()
    idMap.set(entry.id, newId)
    media.push({ id: newId, name: entry.name, blob: new Blob([data], { type: entry.type }) })
  }

  const imported: Game = {
    ...game,
    id: crypto.randomUUID(),
    rounds: game.rounds.map((round) => ({
      ...round,
      categories: round.categories.map((category) => ({
        ...category,
        questions: category.questions.map((question) => remapQuestion(question, idMap)),
      })),
    })),
  }
  if (game.finalQuestions) {
    imported.finalQuestions = game.finalQuestions.map((question) => remapQuestion(question, idMap))
  }

  return { game: imported, media }
}

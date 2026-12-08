// Export a saved game to a .zip file and import a .zip as a new game.

import { collectMediaIds, db, getGame } from '../db'
import type { Game, Id, MediaFile } from '../types'
import { archiveFileName, buildArchive, parseArchive } from './archive'

/** Builds the archive and lets the browser download it. */
export async function exportGameToFile(gameId: Id): Promise<void> {
  const game = await getGame(gameId)
  if (!game) throw new Error('Гру не знайдено.')

  const ids = [...new Set(collectMediaIds(game))]
  const files = await db.media.bulkGet(ids)
  const media = files.filter((file): file is MediaFile => file !== undefined)

  const blob = await buildArchive(game, media)
  downloadBlob(blob, archiveFileName(game))
}

/** Reads the archive and saves it as a new game with its media, all or nothing. */
export async function importGameFromFile(file: File): Promise<Game> {
  const { game, media } = await parseArchive(file)
  await db.transaction('rw', db.games, db.media, async () => {
    await db.media.bulkAdd(media)
    await db.games.add(game)
  })
  return game
}

/** Standard trick: a temporary link with the `download` attribute, clicked from code. */
function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Give the browser a moment to start the download before releasing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

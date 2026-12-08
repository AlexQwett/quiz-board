import { useEffect, useRef, useState } from 'react'
import { cleanupUnusedMedia, deleteGame, listGames, saveGame } from '../db'
import { createGame } from '../gameFactory'
import { ArchiveError } from '../transfer/archive'
import { exportGameToFile, importGameFromFile } from '../transfer/gameTransfer'
import type { Game, Id } from '../types'

interface GameListProps {
  onOpen: (gameId: Id) => void
}

function GameList({ onOpen }: GameListProps) {
  // null = still loading from IndexedDB
  const [games, setGames] = useState<Game[] | null>(null)
  const importInputRef = useRef<HTMLInputElement>(null)
  // Id of the game being exported, or 'import' while importing (buttons are disabled).
  const [busy, setBusy] = useState<Id | 'import' | null>(null)

  // Remove media files that no game uses any more (see SPEC.md, section 2).
  useEffect(() => {
    cleanupUnusedMedia()
      .then((count) => {
        if (count > 0) console.info(`Removed unused media files: ${count}`)
      })
      .catch((error: unknown) => console.error('Media cleanup failed', error))
  }, [])

  useEffect(() => {
    // If the component disappears before loading finishes, ignore the result.
    let cancelled = false
    listGames().then((list) => {
      if (!cancelled) setGames(list)
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleCreate() {
    const game = createGame()
    await saveGame(game)
    onOpen(game.id)
  }

  async function handleExport(game: Game) {
    setBusy(game.id)
    try {
      await exportGameToFile(game.id)
    } catch (error) {
      console.error('Export failed', error)
      window.alert('Не вдалося експортувати гру.')
    } finally {
      setBusy(null)
    }
  }

  async function handleImport(file: File | undefined) {
    if (!file) return // dialog was cancelled
    setBusy('import')
    try {
      const game = await importGameFromFile(file)
      setGames(await listGames())
      window.alert(`Гру «${game.title || 'Без назви'}» імпортовано.`)
    } catch (error) {
      console.error('Import failed', error)
      window.alert(
        error instanceof ArchiveError
          ? `Не вдалося імпортувати: ${error.message}`
          : 'Не вдалося імпортувати гру.',
      )
    } finally {
      setBusy(null)
    }
  }

  async function handleDelete(game: Game) {
    const ok = window.confirm(
      `Видалити гру «${game.title || 'Без назви'}» разом із її медіафайлами? Це не можна скасувати.`,
    )
    if (!ok) return
    await deleteGame(game.id)
    setGames((prev) => prev?.filter((g) => g.id !== game.id) ?? null)
  }

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Мої ігри</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              const input = importInputRef.current
              if (!input) return
              input.value = '' // allows importing the same file again
              input.click()
            }}
            disabled={busy !== null}
            className="rounded-lg bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300 disabled:opacity-50"
          >
            {busy === 'import' ? 'Імпорт…' : 'Імпорт .zip'}
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-600"
          >
            + Нова гра
          </button>
        </div>
        <input
          ref={importInputRef}
          type="file"
          accept=".zip,application/zip"
          hidden
          onChange={(e) => handleImport(e.target.files?.[0])}
        />
      </div>

      {games === null && <p className="text-slate-500">Завантаження…</p>}

      {games?.length === 0 && (
        <p className="text-slate-500">Ігор ще немає. Створи першу!</p>
      )}

      <ul className="space-y-2">
        {games?.map((game) => (
          <li
            key={game.id}
            className="flex items-center justify-between rounded-lg bg-white px-4 py-3 shadow-sm"
          >
            <div>
              <div className="font-semibold text-slate-800">
                {game.title || 'Без назви'}
              </div>
              <div className="text-sm text-slate-500">Раундів: {game.rounds.length}</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onOpen(game.id)}
                className="rounded-md bg-slate-200 px-3 py-1 text-slate-800 hover:bg-slate-300"
              >
                Відкрити
              </button>
              <button
                type="button"
                onClick={() => handleExport(game)}
                disabled={busy !== null}
                title="Зберегти гру з медіа в .zip-файл"
                className="rounded-md bg-slate-200 px-3 py-1 text-slate-800 hover:bg-slate-300 disabled:opacity-50"
              >
                {busy === game.id ? 'Експорт…' : 'Експорт'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(game)}
                className="rounded-md px-3 py-1 text-red-600 hover:bg-red-50"
              >
                Видалити
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default GameList

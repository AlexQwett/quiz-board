import { useEffect, useState } from 'react'
import { cleanupUnusedMedia, deleteGame, listGames, saveGame } from '../db'
import { createGame } from '../gameFactory'
import type { Game, Id } from '../types'

interface GameListProps {
  onOpen: (gameId: Id) => void
}

function GameList({ onOpen }: GameListProps) {
  // null = still loading from IndexedDB
  const [games, setGames] = useState<Game[] | null>(null)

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
        <button
          type="button"
          onClick={handleCreate}
          className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-600"
        >
          + Нова гра
        </button>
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

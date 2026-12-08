import { useEffect, useState } from 'react'
import { listGames } from '../db'
import type { Game } from '../types'

interface GameSelectProps {
  onSelect: (game: Game) => void
}

/** List of saved games to choose one for playing. */
function GameSelect({ onSelect }: GameSelectProps) {
  // null = still loading
  const [games, setGames] = useState<Game[] | null>(null)

  useEffect(() => {
    let cancelled = false
    listGames().then((list) => {
      if (!cancelled) setGames(list)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="max-w-2xl">
      <h2 className="mb-4 text-2xl font-semibold">Обери гру</h2>

      {games === null && <p className="text-slate-400">Завантаження…</p>}

      {games?.length === 0 && (
        <p className="text-slate-400">
          Ігор ще немає. Створи гру в{' '}
          <a href="/editor" target="_blank" className="text-yellow-400 underline">
            редакторі
          </a>
          , потім онови цю сторінку.
        </p>
      )}

      <ul className="space-y-2">
        {games?.map((game) => (
          <li
            key={game.id}
            className="flex items-center justify-between rounded-lg bg-slate-800 px-4 py-3"
          >
            <div>
              <div className="font-semibold">{game.title || 'Без назви'}</div>
              <div className="text-sm text-slate-400">Раундів: {game.rounds.length}</div>
            </div>
            <button
              type="button"
              onClick={() => onSelect(game)}
              className="rounded-md bg-yellow-500 px-3 py-1 font-semibold text-slate-900 hover:bg-yellow-400"
            >
              Обрати
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default GameSelect

import { useEffect, useState } from 'react'
import { getGame, saveGame } from '../db'
import type { Game, Id } from '../types'

interface GameEditorProps {
  gameId: Id
  onBack: () => void
}

function GameEditor({ gameId, onBack }: GameEditorProps) {
  // undefined = still loading, null = no game with this id
  const [game, setGame] = useState<Game | null | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    getGame(gameId).then((found) => {
      if (!cancelled) setGame(found ?? null)
    })
    return () => {
      cancelled = true
    }
  }, [gameId])

  /** Autosave: every change updates the screen and is written to IndexedDB. */
  function updateGame(next: Game) {
    setGame(next)
    saveGame(next).catch((error: unknown) => {
      console.error('Failed to save game', error)
    })
  }

  const backButton = (
    <button
      type="button"
      onClick={onBack}
      className="mb-6 text-blue-700 hover:underline"
    >
      ← До списку ігор
    </button>
  )

  if (game === undefined) {
    return <p className="text-slate-500">Завантаження…</p>
  }

  if (game === null) {
    return (
      <section className="mx-auto max-w-3xl">
        {backButton}
        <p className="text-slate-700">Гру не знайдено.</p>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-3xl">
      {backButton}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-600">Назва гри</span>
        <input
          type="text"
          value={game.title}
          onChange={(e) => updateGame({ ...game, title: e.target.value })}
          placeholder="Без назви"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-2xl font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
        />
      </label>

      <p className="mt-8 text-slate-500">Раунди й категорії з'являться в наступному кроці.</p>
    </section>
  )
}

export default GameEditor

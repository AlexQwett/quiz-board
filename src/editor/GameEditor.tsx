import { useEffect, useState } from 'react'
import { getGame, saveGame } from '../db'
import { createRound } from '../gameFactory'
import type { Game, Id, Round } from '../types'
import { moveItem, removeAt, replaceAt } from './arrayUtils'
import FinalEditor from './FinalEditor'
import RoundEditor from './RoundEditor'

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

  function setRounds(rounds: Round[]) {
    if (game) updateGame({ ...game, rounds })
  }

  function handleDeleteRound(index: number) {
    if (!game) return
    const round = game.rounds[index]
    if (
      round.categories.length > 0 &&
      !window.confirm(
        `Видалити раунд «${round.title || 'Без назви'}» разом із категоріями (${round.categories.length})?`,
      )
    ) {
      return
    }
    setRounds(removeAt(game.rounds, index))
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

      <h2 className="mt-8 mb-3 text-xl font-semibold text-slate-700">Раунди</h2>

      {game.rounds.length === 0 && (
        <p className="mb-3 text-slate-500">Раундів ще немає.</p>
      )}

      <div className="space-y-4">
        {game.rounds.map((round, index) => (
          <RoundEditor
            key={round.id}
            round={round}
            number={index + 1}
            onChange={(next) => setRounds(replaceAt(game.rounds, index, next))}
            onDelete={() => handleDeleteRound(index)}
            onMoveUp={
              index > 0 ? () => setRounds(moveItem(game.rounds, index, index - 1)) : undefined
            }
            onMoveDown={
              index < game.rounds.length - 1
                ? () => setRounds(moveItem(game.rounds, index, index + 1))
                : undefined
            }
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => setRounds([...game.rounds, createRound(game.rounds.length + 1)])}
        className="mt-4 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-600"
      >
        + Раунд
      </button>

      <FinalEditor
        questions={game.finalQuestions ?? []}
        onChange={(finalQuestions) => updateGame({ ...game, finalQuestions })}
      />
    </section>
  )
}

export default GameEditor

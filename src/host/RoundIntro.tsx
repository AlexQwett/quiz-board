import { useEffect, useRef } from 'react'
import { advanceIntro, currentRound, isPaused, showBoard } from '../game/session'
import type { GameSession } from '../types'
import type { UpdateSession } from './updateSession'

/** How long the display shows the round title and each category. */
const ROUND_TITLE_MS = 4000
const CATEGORY_MS = 5000

interface RoundIntroProps {
  session: GameSession
  update: UpdateSession
}

/**
 * Round intro: the display shows the round title, then the categories one by one,
 * then the board. The host window runs the timer, because it owns the game state.
 */
function RoundIntro({ session, update }: RoundIntroProps) {
  const round = currentRound(session)
  const categories = round?.categories ?? []
  const categoryIndex =
    session.phase.type === 'round-intro' ? session.phase.categoryIndex : null
  const paused = isPaused(session)

  // Latest update function, so that re-renders (e.g. score changes) don't restart the timer.
  const updateRef = useRef(update)
  useEffect(() => {
    updateRef.current = update
  })

  // Each step gets its own timer. Pause cancels it; resume starts the step's time over.
  useEffect(() => {
    if (paused) return
    const duration = categoryIndex === null ? ROUND_TITLE_MS : CATEGORY_MS
    const timer = setTimeout(() => updateRef.current(advanceIntro), duration)
    return () => clearTimeout(timer)
  }, [categoryIndex, paused])

  return (
    <section>
      <p className="text-slate-400">
        Раунд {session.roundIndex + 1} з {session.game.rounds.length}
      </p>
      <h2 className="mb-2 text-4xl font-bold">{round?.title || 'Без назви'}</h2>
      {round && round.multiplier !== 1 && (
        <p className="mb-4 text-xl text-yellow-400">Бали ×{round.multiplier}</p>
      )}

      <p className="mt-4 mb-2 text-slate-400">
        {categoryIndex === null
          ? 'На екрані гри — назва раунду'
          : `На екрані гри — категорія ${categoryIndex + 1} з ${categories.length}`}
      </p>
      <ol className="space-y-1">
        {categories.map((category, i) => (
          <li
            key={category.id}
            className={`rounded-md px-3 py-1 ${
              i === categoryIndex ? 'bg-blue-700 font-bold' : 'text-slate-300'
            }`}
          >
            {i + 1}. {category.title || 'Без назви'}
          </li>
        ))}
      </ol>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => update(advanceIntro)}
          className="rounded-lg bg-blue-700 px-6 py-3 text-lg font-bold hover:bg-blue-600"
        >
          Далі →
        </button>
        <button
          type="button"
          onClick={() => update(showBoard)}
          className="rounded-lg bg-yellow-500 px-6 py-3 text-lg font-bold text-slate-900 hover:bg-yellow-400"
        >
          До поля →
        </button>
      </div>
    </section>
  )
}

export default RoundIntro

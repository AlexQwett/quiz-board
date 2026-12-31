import {
  currentRound,
  hasFinal,
  isLastRound,
  isPlayed,
  isRoundComplete,
  nextRound,
  openQuestion,
  questionValue,
} from '../game/session'
import type { GameSession } from '../types'
import { SPECIAL_MARKS } from './specialMarks'
import type { UpdateSession } from './updateSession'

interface HostBoardProps {
  session: GameSession
  update: UpdateSession
}

/** The board: categories in rows, questions in columns. Click a cell to open it. */
function HostBoard({ session, update }: HostBoardProps) {
  const round = currentRound(session)
  if (!round) return null

  const columns = Math.max(0, ...round.categories.map((c) => c.questions.length))
  const lastRoundLabel = hasFinal(session) ? 'Фінал →' : 'Фінальне табло →'

  function handleNextRound() {
    if (
      !isRoundComplete(session) &&
      !window.confirm('У раунді ще є незіграні питання. Все одно перейти далі?')
    ) {
      return
    }
    update(nextRound)
  }

  return (
    <section>
      <h2 className="mb-4 text-2xl font-semibold">
        {round.title || 'Без назви'}
        {round.multiplier !== 1 && (
          <span className="ml-2 text-yellow-400">×{round.multiplier}</span>
        )}
      </h2>

      {round.categories.length === 0 ? (
        <p className="mb-4 text-slate-400">У цьому раунді немає категорій.</p>
      ) : (
        <div
          className="mb-6 grid gap-2"
          // Number of columns depends on the data, so it's set via style.
          style={{ gridTemplateColumns: `minmax(8rem, auto) repeat(${columns}, minmax(4rem, 1fr))` }}
        >
          {round.categories.map((category) => (
            <div key={category.id} className="contents">
              <div className="flex items-center rounded-md bg-slate-800 px-3 py-2 font-semibold">
                {category.title || 'Без назви'}
              </div>
              {Array.from({ length: columns }, (_, i) => {
                const question = category.questions[i]
                if (!question || isPlayed(session, question.id)) {
                  return <div key={i} className="rounded-md bg-slate-800/30" />
                }
                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => update((s) => openQuestion(s, question.id))}
                    className="rounded-md bg-blue-800 px-2 py-3 text-xl font-bold text-yellow-400 hover:bg-blue-700"
                  >
                    {questionValue(question, round)}
                    {SPECIAL_MARKS[question.specialType] && (
                      <span className="ml-1 text-base">{SPECIAL_MARKS[question.specialType]}</span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={handleNextRound}
        className="rounded-lg bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600"
      >
        {isLastRound(session) ? lastRoundLabel : 'Наступний раунд →'}
      </button>
    </section>
  )
}

export default HostBoard

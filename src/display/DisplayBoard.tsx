import { currentRound, isPlayed, questionValue } from '../game/session'
import type { GameSession } from '../types'

/** The board for players: categories in rows on the left, values in columns. */
function DisplayBoard({ session }: { session: GameSession }) {
  const round = currentRound(session)
  if (!round) return null

  const columns = Math.max(0, ...round.categories.map((c) => c.questions.length))

  return (
    <div
      className="grid h-full gap-[0.6vh] p-[2vh]"
      style={{
        gridTemplateColumns: `minmax(0, 1.6fr) repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${round.categories.length}, minmax(0, 1fr))`,
      }}
    >
      {round.categories.map((category) => (
        <div key={category.id} className="contents">
          <div className="flex items-center rounded-md bg-stage-deep/60 px-[1.5vw] text-[min(2.4vw,4vh)] leading-tight font-bold text-white uppercase">
            {category.title}
          </div>
          {Array.from({ length: columns }, (_, i) => {
            const question = category.questions[i]
            const visible = question && !isPlayed(session, question.id)
            return (
              <div
                key={question?.id ?? i}
                className={`flex items-center justify-center rounded-md ${
                  visible ? 'bg-stage-cell shadow-inner' : 'bg-stage-deep/30'
                }`}
              >
                {visible && (
                  <span className="text-[min(4vw,7vh)] font-extrabold text-stage-accent drop-shadow">
                    {questionValue(question, round)}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default DisplayBoard

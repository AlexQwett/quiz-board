import type { GameSession } from '../types'

/** Final ranking, the winner first. */
function DisplayFinal({ session }: { session: GameSession }) {
  const ranking = [...session.participants].sort((a, b) => b.score - a.score)

  return (
    <div className="flex h-full flex-col items-center justify-center gap-[2vh] p-[4vh]">
      <h1 className="mb-[2vh] text-[min(7vw,11vh)] font-extrabold text-stage-accent">
        Підсумки гри
      </h1>
      <ol className="w-full max-w-[70vw] space-y-[1.5vh]">
        {ranking.map((p, index) => (
          <li
            key={p.id}
            className={`flex justify-between rounded-xl px-[2vw] py-[1.5vh] text-[min(3.5vw,6vh)] font-bold ${
              index === 0 ? 'bg-stage-accent text-stage-deep' : 'bg-stage-card text-white'
            }`}
          >
            <span className="truncate">
              {index === 0 ? '🏆 ' : `${index + 1}. `}
              {p.name}
            </span>
            <span className="ml-[2vw] tabular-nums">{p.score}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default DisplayFinal

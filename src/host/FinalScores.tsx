import type { GameSession } from '../types'

/** Final ranking, highest score first. */
function FinalScores({ session }: { session: GameSession }) {
  // sort() changes the array in place, so sort a copy.
  const ranking = [...session.participants].sort((a, b) => b.score - a.score)

  return (
    <section className="max-w-xl">
      <h2 className="mb-4 text-3xl font-bold">Гру завершено!</h2>
      <ol className="space-y-2">
        {ranking.map((p, index) => (
          <li
            key={p.id}
            className={`flex justify-between rounded-lg px-4 py-3 text-xl ${
              index === 0 ? 'bg-yellow-500 font-bold text-slate-900' : 'bg-slate-800'
            }`}
          >
            <span>
              {index + 1}. {p.name}
            </span>
            <span className="tabular-nums">{p.score}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-slate-400">Щоб почати нову гру, натисни «Завершити гру» вгорі.</p>
    </section>
  )
}

export default FinalScores

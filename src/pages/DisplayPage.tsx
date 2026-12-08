import { useDisplaySync } from '../sync/useSync'

function DisplayPage() {
  const session = useDisplaySync()

  if (session === null) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-blue-900 p-8 text-center">
        <h1 className="text-7xl font-bold text-yellow-400">Quiz Board</h1>
        <p className="mt-4 text-2xl text-blue-200">Очікуємо початку гри…</p>
      </main>
    )
  }

  // TEMPORARY: the real board, question and scoreboard come in a later step.
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-blue-900 p-8 text-center">
      <h1 className="text-6xl font-bold text-yellow-400">{session.game.title}</h1>
      {session.phase.type !== 'lobby' && (
        <p className="text-2xl text-blue-200">
          Фаза: {session.phase.type}
          {session.paused && " (пауза)"}
        </p>
      )}
      <ul className="flex flex-wrap justify-center gap-4">
        {session.participants.map((p) => (
          <li key={p.id} className="rounded-lg bg-blue-800 px-6 py-3 text-3xl text-white">
            {p.name}
          </li>
        ))}
      </ul>
    </main>
  )
}

export default DisplayPage

import { useDisplaySync } from '../sync/useSync'

function DisplayPage() {
  const state = useDisplaySync()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-blue-900 p-8 text-center">
      {state.screen === 'idle' ? (
        <>
          <h1 className="text-7xl font-bold text-yellow-400">Quiz Board</h1>
          <p className="mt-4 text-2xl text-blue-200">Очікуємо початку гри…</p>
        </>
      ) : (
        <p className="text-6xl font-bold text-white">{state.text}</p>
      )}
    </main>
  )
}

export default DisplayPage

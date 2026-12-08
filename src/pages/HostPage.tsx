import { createSession } from '../game/session'
import { usePersistentState } from '../hooks/usePersistentState'
import GameSelect from '../host/GameSelect'
import Lobby from '../host/Lobby'
import type { UpdateSession } from '../host/updateSession'
import type { SyncState } from '../sync/channel'
import { useHostSync } from '../sync/useSync'

/** Window name: opening it again focuses the same window instead of a new one. */
const DISPLAY_WINDOW_NAME = 'quiz-board-display'

function HostPage() {
  // The current game session (null = no game chosen).
  // Kept in localStorage: survives reloading or reopening the host window.
  const [session, setSession] = usePersistentState<SyncState>('quiz-board:host-state:v2', null)

  useHostSync(session)

  // Functional update: the action always gets the latest session.
  const update: UpdateSession = (action) => {
    setSession((prev) => (prev ? action(prev) : prev))
  }

  function handleEndGame() {
    if (window.confirm('Завершити гру? Бали й прогрес буде втрачено.')) {
      setSession(null)
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 p-8 text-white">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Пульт ведучого</h1>
        <div className="flex gap-2">
          {session && (
            <button
              type="button"
              onClick={handleEndGame}
              className="rounded-lg px-4 py-2 text-red-400 hover:bg-slate-800"
            >
              Завершити гру
            </button>
          )}
          <button
            type="button"
            onClick={() => window.open('/display', DISPLAY_WINDOW_NAME, 'popup')}
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold hover:bg-blue-600"
          >
            Відкрити екран гри
          </button>
        </div>
      </div>

      {session === null && <GameSelect onSelect={(game) => setSession(createSession(game))} />}

      {session?.phase.type === 'lobby' && <Lobby session={session} update={update} />}

      {session && session.phase.type !== 'lobby' && (
        // TEMPORARY: the board and question controls come in the next step.
        <p className="text-slate-400">
          Гра «{session.game.title}» почалась (фаза: {session.phase.type}). Поле й питання — у
          наступному кроці.
        </p>
      )}
    </main>
  )
}

export default HostPage

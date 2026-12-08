import { useState } from 'react'
import { usePersistentState } from '../hooks/usePersistentState'
import type { DisplayState } from '../sync/channel'
import { useHostSync } from '../sync/useSync'

/** Window name: opening it again focuses the same window instead of a new one. */
const DISPLAY_WINDOW_NAME = 'quiz-board-display'

function HostPage() {
  // Kept in localStorage: survives reloading or reopening the host window.
  const [displayState, setDisplayState] = usePersistentState<DisplayState>(
    'quiz-board:host-state:v1',
    { screen: 'idle' },
  )
  const [text, setText] = useState('')

  useHostSync(displayState)

  return (
    <main className="min-h-screen bg-slate-900 p-8 text-white">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Пульт ведучого</h1>
        <button
          type="button"
          onClick={() => window.open('/display', DISPLAY_WINDOW_NAME, 'popup')}
          className="rounded-lg bg-blue-700 px-4 py-2 font-semibold hover:bg-blue-600"
        >
          Відкрити екран гри
        </button>
      </div>

      {/* TEMPORARY sync test for stage 2 */}
      <section className="max-w-xl space-y-3 rounded-lg bg-slate-800 p-4">
        <h2 className="font-semibold text-slate-300">Перевірка зв'язку з екраном гри</h2>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Текст для екрана гри"
          className="w-full rounded-md bg-slate-700 px-3 py-2 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDisplayState({ screen: 'message', text })}
            disabled={text.trim() === ''}
            className="rounded-md bg-yellow-500 px-3 py-1 font-semibold text-slate-900 hover:bg-yellow-400 disabled:opacity-40"
          >
            Показати на екрані
          </button>
          <button
            type="button"
            onClick={() => setDisplayState({ screen: 'idle' })}
            className="rounded-md bg-slate-600 px-3 py-1 hover:bg-slate-500"
          >
            Очистити
          </button>
        </div>
        <p className="text-sm text-slate-400">
          Зараз на екрані:{' '}
          {displayState.screen === 'idle' ? 'заставка' : `«${displayState.text}»`}
        </p>
      </section>
    </main>
  )
}

export default HostPage

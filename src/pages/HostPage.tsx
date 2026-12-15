import { useState } from 'react'
import { audioEnded, createSession, togglePause } from '../game/session'
import { usePersistentState } from '../hooks/usePersistentState'
import FinalScores from '../host/FinalScores'
import GameSelect from '../host/GameSelect'
import HostBoard from '../host/HostBoard'
import HostScoreboard from '../host/HostScoreboard'
import Lobby from '../host/Lobby'
import QuestionPanel from '../host/QuestionPanel'
import RoundIntro from '../host/RoundIntro'
import type { UpdateSession } from '../host/updateSession'
import type { DisplayMessage, SyncState } from '../sync/channel'
import { useHostSync } from '../sync/useSync'
import type { GameSession } from '../types'

/** Window name: opening it again focuses the same window instead of a new one. */
const DISPLAY_WINDOW_NAME = 'quiz-board-display'

function HostPage() {
  // The current game session (null = no game chosen).
  // Kept in localStorage: survives reloading or reopening the host window.
  // v4: the question phase got the special-question state.
  const [session, setSession] = usePersistentState<SyncState>('quiz-board:host-state:v4', null)
  // The display reported that the browser blocked the sound (UI-only, not saved).
  const [audioBlocked, setAudioBlocked] = useState(false)

  // Functional update: the action always gets the latest session.
  const update: UpdateSession = (action) => {
    setSession((prev) => (prev ? action(prev) : prev))
  }

  function handleDisplayMessage(message: DisplayMessage) {
    if (message.type !== 'audio-status') return
    setAudioBlocked(message.status === 'blocked')
    if (message.status === 'ended') {
      update((s) => audioEnded(s, message.playId))
    }
  }

  useHostSync(session, handleDisplayMessage)

  function handleEndGame() {
    const finished = session?.phase.type === 'finished'
    if (finished || window.confirm('Завершити гру? Бали й прогрес буде втрачено.')) {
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
        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1">
            {session.phase.type !== 'finished' && (
              <PauseBar paused={session.paused} onToggle={() => update(togglePause)} />
            )}
            {/* During pause the game controls are dimmed and not clickable. */}
            <div className={session.paused ? 'pointer-events-none opacity-40' : undefined}>
              <PhaseView session={session} update={update} audioBlocked={audioBlocked} />
            </div>
          </div>
          <div className="w-80 shrink-0">
            <HostScoreboard session={session} update={update} />
          </div>
        </div>
      )}
    </main>
  )
}

/** The main panel for the current phase (except lobby). */
interface PhaseViewProps {
  session: GameSession
  update: UpdateSession
  audioBlocked: boolean
}

function PhaseView({ session, update, audioBlocked }: PhaseViewProps) {
  switch (session.phase.type) {
    case 'round-intro':
      return <RoundIntro session={session} update={update} />
    case 'board':
      return <HostBoard session={session} update={update} />
    case 'question':
      return <QuestionPanel session={session} update={update} audioBlocked={audioBlocked} />
    case 'finished':
      return <FinalScores session={session} />
    case 'lobby':
      return null
  }
}

function PauseBar({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <div
      className={`mb-6 flex items-center justify-between rounded-lg px-4 py-2 ${
        paused ? 'bg-orange-600' : 'bg-slate-800'
      }`}
    >
      <span>{paused ? '⏸ Пауза — на екрані гри заставка «Пауза»' : 'Гра йде'}</span>
      <button
        type="button"
        onClick={onToggle}
        className="rounded-md bg-slate-900/40 px-3 py-1 font-semibold hover:bg-slate-900/60"
      >
        {paused ? '▶ Продовжити' : '⏸ Пауза'}
      </button>
    </div>
  )
}

export default HostPage

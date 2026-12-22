import { useState, type FormEvent } from 'react'
import { addParticipant, removeParticipant, setTheme, startGame } from '../game/session'
import { THEMES } from '../themes'
import BreakImages from './BreakImages'
import type { GameSession } from '../types'
import type { UpdateSession } from './updateSession'

interface LobbyProps {
  session: GameSession
  update: UpdateSession
}

/** Before the start: add participants and start the game. */
function Lobby({ session, update }: LobbyProps) {
  const [name, setName] = useState('')

  function handleAdd(e: FormEvent) {
    e.preventDefault() // don't reload the page on form submit
    if (name.trim() === '') return
    update((s) => addParticipant(s, name))
    setName('')
  }

  const noRounds = session.game.rounds.length === 0
  const noParticipants = session.participants.length === 0

  return (
    <section className="max-w-xl">
      <h2 className="mb-1 text-2xl font-semibold">{session.game.title || 'Без назви'}</h2>
      <p className="mb-6 text-slate-400">Раундів: {session.game.rounds.length}</p>

      <h3 className="mb-2 font-semibold text-slate-300">Тема екрана гри</h3>
      <div className="mb-6 flex gap-2">
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => update((s) => setTheme(s, theme.id))}
            aria-pressed={session.theme === theme.id}
            className={`rounded-md px-4 py-2 font-semibold ${
              session.theme === theme.id
                ? 'bg-yellow-500 text-slate-900'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            {theme.label}
          </button>
        ))}
      </div>

      <h3 className="mb-2 font-semibold text-slate-300">Учасники (гравці або команди)</h3>

      <form onSubmit={handleAdd} className="mb-3 flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ім'я або назва команди"
          className="min-w-0 flex-1 rounded-md bg-slate-700 px-3 py-2 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={name.trim() === ''}
          className="rounded-md bg-blue-700 px-4 py-2 font-semibold hover:bg-blue-600 disabled:opacity-40"
        >
          Додати
        </button>
      </form>

      {noParticipants ? (
        <p className="mb-6 text-slate-400">Ще нікого немає.</p>
      ) : (
        <ul className="mb-6 space-y-1">
          {session.participants.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-md bg-slate-800 px-3 py-2"
            >
              <span>{p.name}</span>
              <button
                type="button"
                onClick={() => update((s) => removeParticipant(s, p.id))}
                title="Видалити учасника"
                className="rounded-md px-2 text-red-400 hover:bg-slate-700"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => update(startGame)}
        disabled={noRounds || noParticipants}
        className="rounded-lg bg-yellow-500 px-6 py-3 text-lg font-bold text-slate-900 hover:bg-yellow-400 disabled:opacity-40"
      >
        Старт
      </button>
      {noRounds && <p className="mt-2 text-sm text-red-400">У грі немає раундів.</p>}
      {!noRounds && noParticipants && (
        <p className="mt-2 text-sm text-slate-400">Додай хоча б одного учасника.</p>
      )}

      <BreakImages />
    </section>
  )
}

export default Lobby

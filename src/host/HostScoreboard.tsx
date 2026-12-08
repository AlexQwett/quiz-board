import { useState } from 'react'
import { adjustScore, setActiveParticipant } from '../game/session'
import type { GameSession } from '../types'
import type { UpdateSession } from './updateSession'

interface HostScoreboardProps {
  session: GameSession
  update: UpdateSession
}

/** Scores, active participant (click a name) and manual score correction. */
function HostScoreboard({ session, update }: HostScoreboardProps) {
  const [amountText, setAmountText] = useState('100')
  const amount = Number(amountText)
  const amountValid = Number.isInteger(amount) && amount > 0

  return (
    <aside className="rounded-lg bg-slate-800 p-4">
      <h2 className="mb-1 font-semibold text-slate-300">Табло</h2>
      <p className="mb-3 text-xs text-slate-400">Клік по імені — обрати, хто обирає питання.</p>

      <ul className="mb-4 space-y-2">
        {session.participants.map((p) => {
          const active = p.id === session.activeParticipantId
          return (
            <li key={p.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => update((s) => setActiveParticipant(s, active ? null : p.id))}
                title={active ? 'Зняти позначку' : 'Зробити активним'}
                className={`min-w-0 flex-1 truncate rounded-md px-2 py-1 text-left ${
                  active ? 'bg-yellow-500 font-semibold text-slate-900' : 'hover:bg-slate-700'
                }`}
              >
                {p.name}
              </button>
              <span className="w-16 text-right font-bold tabular-nums">{p.score}</span>
              <button
                type="button"
                onClick={() => update((s) => adjustScore(s, p.id, -amount))}
                disabled={!amountValid}
                title={`−${amountText}`}
                className="rounded-md bg-slate-700 px-2 hover:bg-slate-600 disabled:opacity-30"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => update((s) => adjustScore(s, p.id, amount))}
                disabled={!amountValid}
                title={`+${amountText}`}
                className="rounded-md bg-slate-700 px-2 hover:bg-slate-600 disabled:opacity-30"
              >
                +
              </button>
            </li>
          )
        })}
      </ul>

      <label className="flex items-center gap-2 text-sm text-slate-400">
        Сума коригування
        <input
          type="number"
          min={1}
          value={amountText}
          onChange={(e) => setAmountText(e.target.value)}
          className="w-20 rounded-md bg-slate-700 px-2 py-1 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </label>
    </aside>
  )
}

export default HostScoreboard

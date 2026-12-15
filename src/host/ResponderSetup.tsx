import { useState, type FormEvent } from 'react'
import { setResponder } from '../game/session'
import type { GameSession, Id, SpecialState } from '../types'
import type { UpdateSession } from './updateSession'

interface ResponderSetupProps {
  session: GameSession
  special: SpecialState
  /** Question value with the round multiplier (shown as a hint). */
  value: number
  update: UpdateSession
}

/**
 * Before a special question is revealed: the host chooses who answers.
 * Auction - the winner and the bid; transfer - who receives the question.
 */
function ResponderSetup({ session, special, value, update }: ResponderSetupProps) {
  const [winnerId, setWinnerId] = useState<Id | ''>('')
  const [bidText, setBidText] = useState('')
  const bid = Number(bidText)
  const bidValid = bidText.trim() !== '' && Number.isInteger(bid) && bid > 0

  function handleAuctionSubmit(e: FormEvent) {
    e.preventDefault()
    if (winnerId === '' || !bidValid) return
    update((s) => setResponder(s, winnerId, bid))
  }

  const active = session.participants.find((p) => p.id === session.activeParticipantId)

  if (special.type === 'auction') {
    return (
      <div className="rounded-lg border border-orange-500 bg-slate-800 p-4">
        <h3 className="mb-1 font-semibold text-orange-300">🔨 Аукціон — на екрані заставка</h3>
        <p className="mb-3 text-sm text-slate-400">
          Гравці називають ставки голосом. Введи переможця і його ставку — після цього питання
          з'явиться на екрані. Номінал: {value}.
        </p>
        <form onSubmit={handleAuctionSubmit} className="flex flex-wrap items-center gap-2">
          <select
            value={winnerId}
            onChange={(e) => setWinnerId(e.target.value)}
            aria-label="Переможець аукціону"
            className="rounded-md bg-slate-700 px-2 py-2 text-white"
          >
            <option value="">— переможець —</option>
            {session.participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.score})
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            value={bidText}
            onChange={(e) => setBidText(e.target.value)}
            placeholder="Ставка"
            aria-label="Ставка"
            className="w-28 rounded-md bg-slate-700 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <button
            type="submit"
            disabled={winnerId === '' || !bidValid}
            className="rounded-md bg-orange-500 px-4 py-2 font-semibold text-slate-900 hover:bg-orange-400 disabled:opacity-40"
          >
            Відкрити питання
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-orange-500 bg-slate-800 p-4">
      <h3 className="mb-1 font-semibold text-orange-300">🔁 Передача — на екрані заставка</h3>
      <p className="mb-3 text-sm text-slate-400">
        {active ? `${active.name} обирає` : 'Учасник, що обрав питання, вирішує'}: відповісти
        самому чи передати іншому. Хто відповідає? На кону {value}.
      </p>
      <div className="flex flex-wrap gap-2">
        {session.participants.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => update((s) => setResponder(s, p.id))}
            className="rounded-md bg-orange-500 px-3 py-2 font-semibold text-slate-900 hover:bg-orange-400"
          >
            {p.name}
            {p.id === session.activeParticipantId && ' (сам)'}
          </button>
        ))}
      </div>
    </div>
  )
}

export default ResponderSetup

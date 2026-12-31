import { useState, type FormEvent } from 'react'
import {
  areFinalBetsReady,
  finalBettors,
  revealFinalQuestion,
  setFinalBet,
  skipFinal,
} from '../game/session'
import type { FinalBet, GameSession, Participant } from '../types'
import type { UpdateSession } from './updateSession'

interface FinalBetsProps {
  session: GameSession
  bets: FinalBet[]
  update: UpdateSession
}

/** Before a final question is revealed: the host enters everyone's bet. */
function FinalBets({ session, bets, update }: FinalBetsProps) {
  const bettors = finalBettors(session)
  const skipping = session.participants.filter((p) => p.score <= 0)

  if (bettors.length === 0) {
    return (
      <div className="rounded-lg border border-orange-500 bg-slate-800 p-4">
        <p className="mb-3">Ні в кого немає додатного рахунку — робити ставки нікому.</p>
        <button
          type="button"
          onClick={() => update(skipFinal)}
          className="rounded-md bg-orange-500 px-4 py-2 font-semibold text-slate-900 hover:bg-orange-400"
        >
          До фінального табло →
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-orange-500 bg-slate-800 p-4">
      <h3 className="mb-1 font-semibold text-orange-300">Ставки</h3>
      <p className="mb-3 text-sm text-slate-400">
        Гравці повідомляють ставки тобі особисто. Ставка — від 1 до свого рахунку.
      </p>
      <ul className="space-y-2">
        {bettors.map((p) => (
          <BetRow
            key={p.id}
            participant={p}
            savedStake={bets.find((bet) => bet.participantId === p.id)?.stake}
            update={update}
          />
        ))}
      </ul>
      {skipping.length > 0 && (
        <p className="mt-3 text-sm text-slate-400">
          Не грають (рахунок 0 або менше): {skipping.map((p) => p.name).join(', ')}
        </p>
      )}
      <button
        type="button"
        onClick={() => update(revealFinalQuestion)}
        disabled={!areFinalBetsReady(session)}
        className="mt-4 rounded-md bg-orange-500 px-4 py-2 font-semibold text-slate-900 hover:bg-orange-400 disabled:opacity-40"
      >
        Відкрити питання
      </button>
    </div>
  )
}

interface BetRowProps {
  participant: Participant
  /** undefined = no bet yet. */
  savedStake: number | undefined
  update: UpdateSession
}

function BetRow({ participant, savedStake, update }: BetRowProps) {
  // The typed text becomes a bet only on submit, so "3" on the way to "300" is not saved.
  const [text, setText] = useState(savedStake?.toString() ?? '')
  const stake = Number(text)
  const valid =
    text.trim() !== '' && Number.isInteger(stake) && stake >= 1 && stake <= participant.score

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (valid) update((s) => setFinalBet(s, participant.id, stake))
  }

  return (
    <li>
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
        <span className="w-40 truncate">{participant.name}</span>
        <input
          type="number"
          min={1}
          max={participant.score}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`1–${participant.score}`}
          aria-label={`Ставка: ${participant.name}`}
          className="w-28 rounded-md bg-slate-700 px-3 py-1 text-white focus:ring-2 focus:ring-orange-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!valid || stake === savedStake}
          className="rounded-md bg-slate-600 px-3 py-1 font-semibold hover:bg-slate-500 disabled:opacity-30"
        >
          {savedStake === undefined ? 'Прийняти' : 'Змінити'}
        </button>
        {savedStake !== undefined &&
          (savedStake <= participant.score ? (
            <span className="text-green-400">✓ {savedStake}</span>
          ) : (
            <span className="text-red-400">{savedStake} — більше за рахунок, введи знову</span>
          ))}
      </form>
    </li>
  )
}

export default FinalBets

import { useState } from 'react'
import type { Round } from '../types'
import { countQuestions, randomizeSpecials } from './randomSpecials'

const DEFAULT_CHANCE = '15'

interface SpecialsRandomizerProps {
  round: Round
  onChange: (round: Round) => void
}

/** Button that randomly makes questions of the round auctions or transfers. */
function SpecialsRandomizer({ round, onChange }: SpecialsRandomizerProps) {
  // UI-only: the chance is not saved with the game, only the resulting types are.
  const [chanceText, setChanceText] = useState(DEFAULT_CHANCE)
  const chance = Number(chanceText)
  const chanceValid =
    chanceText.trim() !== '' && Number.isInteger(chance) && chance >= 1 && chance <= 100

  const auctions = countQuestions(round, 'auction')
  const transfers = countQuestions(round, 'transfer')
  const hasQuestions = round.categories.some((category) => category.questions.length > 0)

  function handleClick() {
    if (
      auctions + transfers > 0 &&
      !window.confirm(
        `У раунді вже є особливі питання (аукціонів: ${auctions}, передач: ${transfers}). Розподілити заново?`,
      )
    ) {
      return
    }
    onChange(randomizeSpecials(round, chance))
  }

  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 pl-6 text-sm text-slate-600">
      <label className="flex items-center gap-1">
        Шанс особливого, %
        <input
          type="number"
          min={1}
          max={100}
          value={chanceText}
          onChange={(e) => setChanceText(e.target.value)}
          className="w-16 rounded-md border border-slate-300 px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none"
        />
      </label>
      <button
        type="button"
        onClick={handleClick}
        disabled={!chanceValid || !hasQuestions}
        title="Кожне питання раунду з цим шансом стане аукціоном або передачею"
        className="rounded-md bg-slate-200 px-3 py-1 text-slate-800 hover:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        🎲 Розподілити випадково
      </button>
      <span>
        Аукціонів: {auctions} · Передач: {transfers}
      </span>
    </div>
  )
}

export default SpecialsRandomizer

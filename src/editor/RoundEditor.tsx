import { createCategory } from '../gameFactory'
import type { Category, Round } from '../types'
import { moveItem, removeAt, replaceAt } from './arrayUtils'
import CategoryEditor from './CategoryEditor'
import ItemControls from './ItemControls'
import SpecialsRandomizer from './SpecialsRandomizer'

const MULTIPLIERS = [1, 2, 3, 4, 5]

interface RoundEditorProps {
  round: Round
  /** Position in the game, starting from 1. */
  number: number
  onChange: (round: Round) => void
  onDelete: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}

function RoundEditor({ round, number, onChange, onDelete, onMoveUp, onMoveDown }: RoundEditorProps) {
  function setCategories(categories: Category[]) {
    onChange({ ...round, categories })
  }

  function handleDeleteCategory(index: number) {
    const category = round.categories[index]
    if (
      category.questions.length > 0 &&
      !window.confirm(
        `Видалити категорію «${category.title || 'Без назви'}» разом із питаннями (${category.questions.length})?`,
      )
    ) {
      return
    }
    setCategories(removeAt(round.categories, index))
  }

  const lastIndex = round.categories.length - 1

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <span className="shrink-0 text-sm font-medium text-slate-500">№{number}</span>
        <input
          type="text"
          value={round.title}
          onChange={(e) => onChange({ ...round, title: e.target.value })}
          placeholder="Назва раунду"
          aria-label="Назва раунду"
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-lg font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
        />
        <label className="flex shrink-0 items-center gap-1 text-sm text-slate-600">
          Множник
          <select
            value={round.multiplier}
            onChange={(e) => onChange({ ...round, multiplier: Number(e.target.value) })}
            className="rounded-md border border-slate-300 px-1 py-1 text-slate-800"
          >
            {MULTIPLIERS.map((m) => (
              <option key={m} value={m}>
                ×{m}
              </option>
            ))}
          </select>
        </label>
        <ItemControls
          itemName="раунд"
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          onDelete={onDelete}
        />
      </div>

      <SpecialsRandomizer round={round} onChange={onChange} />

      <div className="space-y-2 pl-6">
        {round.categories.map((category, index) => (
          <CategoryEditor
            key={category.id}
            category={category}
            onChange={(next) => setCategories(replaceAt(round.categories, index, next))}
            onDelete={() => handleDeleteCategory(index)}
            onMoveUp={
              index > 0
                ? () => setCategories(moveItem(round.categories, index, index - 1))
                : undefined
            }
            onMoveDown={
              index < lastIndex
                ? () => setCategories(moveItem(round.categories, index, index + 1))
                : undefined
            }
          />
        ))}
        <button
          type="button"
          onClick={() => setCategories([...round.categories, createCategory()])}
          className="rounded-md px-3 py-1 text-sm text-blue-700 hover:bg-blue-50"
        >
          + Категорія
        </button>
      </div>
    </div>
  )
}

export default RoundEditor

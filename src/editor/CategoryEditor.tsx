import type { Category } from '../types'
import ItemControls from './ItemControls'

interface CategoryEditorProps {
  category: Category
  onChange: (category: Category) => void
  onDelete: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}

function CategoryEditor({ category, onChange, onDelete, onMoveUp, onMoveDown }: CategoryEditorProps) {
  return (
    <div className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2">
      <input
        type="text"
        value={category.title}
        onChange={(e) => onChange({ ...category, title: e.target.value })}
        placeholder="Назва категорії"
        aria-label="Назва категорії"
        className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none"
      />
      <span className="shrink-0 text-sm text-slate-500">Питань: {category.questions.length}</span>
      <ItemControls
        itemName="категорію"
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onDelete={onDelete}
      />
    </div>
  )
}

export default CategoryEditor

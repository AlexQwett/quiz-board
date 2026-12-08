interface ItemControlsProps {
  /** Omit to disable the button (e.g. for the first item). */
  onMoveUp?: () => void
  /** Omit to disable the button (e.g. for the last item). */
  onMoveDown?: () => void
  onDelete: () => void
  /** What is being deleted, for the button tooltip, e.g. "раунд". */
  itemName: string
}

const buttonClass =
  'rounded-md px-2 py-1 text-slate-600 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'

/** Move up / move down / delete buttons for an item in a list. */
function ItemControls({ onMoveUp, onMoveDown, onDelete, itemName }: ItemControlsProps) {
  return (
    <div className="flex shrink-0 gap-1">
      <button
        type="button"
        onClick={onMoveUp}
        disabled={!onMoveUp}
        title="Перемістити вище"
        className={buttonClass}
      >
        ↑
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={!onMoveDown}
        title="Перемістити нижче"
        className={buttonClass}
      >
        ↓
      </button>
      <button
        type="button"
        onClick={onDelete}
        title={`Видалити ${itemName}`}
        className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50"
      >
        ✕
      </button>
    </div>
  )
}

export default ItemControls

import type { Question, SpecialType } from '../types'
import ContentEditor from './ContentEditor'
import ItemControls from './ItemControls'
import PointsInput from './PointsInput'

const SPECIAL_TYPE_LABELS: Record<SpecialType, string> = {
  normal: 'Звичайне',
  auction: 'Аукціон',
  transfer: 'Передача',
}

// Object.keys() returns string[], so the cast restores the precise type.
const SPECIAL_TYPES = Object.keys(SPECIAL_TYPE_LABELS) as SpecialType[]

interface QuestionEditorProps {
  question: Question
  onChange: (question: Question) => void
  onDelete: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}

function QuestionEditor({ question, onChange, onDelete, onMoveUp, onMoveDown }: QuestionEditorProps) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <div className="mb-2 flex items-center gap-3">
        <PointsInput
          value={question.points}
          onChange={(points) => onChange({ ...question, points })}
        />
        <select
          value={question.specialType}
          onChange={(e) =>
            onChange({ ...question, specialType: e.target.value as SpecialType })
          }
          aria-label="Тип питання"
          className="rounded-md border border-slate-300 px-1 py-1 text-sm text-slate-800"
        >
          {SPECIAL_TYPES.map((type) => (
            <option key={type} value={type}>
              {SPECIAL_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <ItemControls
          itemName="питання"
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          onDelete={onDelete}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ContentEditor
          label="Питання"
          content={question.question}
          allowFrame
          onChange={(content) => onChange({ ...question, question: content })}
        />
        <ContentEditor
          label="Відповідь"
          content={question.answer}
          onChange={(content) => onChange({ ...question, answer: content })}
        />
      </div>
    </div>
  )
}

export default QuestionEditor

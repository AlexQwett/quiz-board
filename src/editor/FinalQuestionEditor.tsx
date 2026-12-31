import type { FinalQuestion } from '../types'
import ContentEditor from './ContentEditor'
import ItemControls from './ItemControls'

interface FinalQuestionEditorProps {
  question: FinalQuestion
  /** Position in the final, starting from 1. */
  number: number
  onChange: (question: FinalQuestion) => void
  onDelete: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}

/** A final question: its topic (shown before the bets), question and answer. */
function FinalQuestionEditor({
  question,
  number,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
}: FinalQuestionEditorProps) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-medium text-slate-500">{number}.</span>
        <input
          type="text"
          value={question.topic}
          onChange={(e) => onChange({ ...question, topic: e.target.value })}
          placeholder="Тема (гравці бачать її до ставок)"
          aria-label={`Тема фінального питання ${number}`}
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none"
        />
        <ItemControls
          itemName="фінальне питання"
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          onDelete={onDelete}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ContentEditor
          label="Питання"
          content={question.question}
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

export default FinalQuestionEditor

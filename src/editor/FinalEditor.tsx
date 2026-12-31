import { createFinalQuestion } from '../gameFactory'
import type { FinalQuestion } from '../types'
import { moveItem, removeAt, replaceAt } from './arrayUtils'
import { isEmptyContent } from './contentUtils'
import FinalQuestionEditor from './FinalQuestionEditor'

interface FinalEditorProps {
  questions: FinalQuestion[]
  onChange: (questions: FinalQuestion[]) => void
}

/** The optional final: a list of questions played after the last round. */
function FinalEditor({ questions, onChange }: FinalEditorProps) {
  function handleDelete(index: number) {
    const { topic, question, answer } = questions[index]
    const isEmpty = topic.trim() === '' && isEmptyContent(question) && isEmptyContent(answer)
    if (!isEmpty && !window.confirm(`Видалити фінальне питання «${topic || 'Без теми'}»?`)) {
      return
    }
    onChange(removeAt(questions, index))
  }

  return (
    <section>
      <h2 className="mt-8 mb-1 text-xl font-semibold text-slate-700">Фінал</h2>
      <p className="mb-3 text-sm text-slate-500">
        Необов'язковий. Після останнього раунду всі учасники з додатним рахунком роблять ставки на
        кожне питання по черзі.
      </p>

      <div className="space-y-3">
        {questions.map((question, index) => (
          <FinalQuestionEditor
            key={question.id}
            question={question}
            number={index + 1}
            onChange={(next) => onChange(replaceAt(questions, index, next))}
            onDelete={() => handleDelete(index)}
            onMoveUp={
              index > 0 ? () => onChange(moveItem(questions, index, index - 1)) : undefined
            }
            onMoveDown={
              index < questions.length - 1
                ? () => onChange(moveItem(questions, index, index + 1))
                : undefined
            }
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChange([...questions, createFinalQuestion()])}
        className="mt-4 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-600"
      >
        + Фінальне питання
      </button>
    </section>
  )
}

export default FinalEditor

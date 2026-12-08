import { useState } from 'react'
import { createQuestion, nextQuestionPoints } from '../gameFactory'
import type { Category, Content, Question } from '../types'
import { moveItem, removeAt, replaceAt } from './arrayUtils'
import ItemControls from './ItemControls'
import QuestionEditor from './QuestionEditor'

interface CategoryEditorProps {
  category: Category
  onChange: (category: Category) => void
  onDelete: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}

function isEmptyContent(content: Content): boolean {
  return content.type === 'text' && content.text.trim() === ''
}

function CategoryEditor({ category, onChange, onDelete, onMoveUp, onMoveDown }: CategoryEditorProps) {
  // Whether the list of questions is shown. UI-only state, not saved.
  const [expanded, setExpanded] = useState(false)

  function setQuestions(questions: Question[]) {
    onChange({ ...category, questions })
  }

  function handleAddQuestion() {
    setQuestions([...category.questions, createQuestion(nextQuestionPoints(category.questions))])
    setExpanded(true)
  }

  function handleDeleteQuestion(index: number) {
    const question = category.questions[index]
    const isEmpty = isEmptyContent(question.question) && isEmptyContent(question.answer)
    if (!isEmpty && !window.confirm(`Видалити питання на ${question.points} балів?`)) {
      return
    }
    setQuestions(removeAt(category.questions, index))
  }

  const lastIndex = category.questions.length - 1

  return (
    <div className="rounded-md bg-slate-50 px-3 py-2">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={category.title}
          onChange={(e) => onChange({ ...category, title: e.target.value })}
          placeholder="Назва категорії"
          aria-label="Назва категорії"
          className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="w-32 shrink-0 rounded-md px-2 py-1 text-left text-sm text-slate-600 hover:bg-slate-200"
        >
          {expanded ? '▾' : '▸'} Питань: {category.questions.length}
        </button>
        <ItemControls
          itemName="категорію"
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          onDelete={onDelete}
        />
      </div>

      {expanded && (
        <div className="mt-2 space-y-2 pl-4">
          {category.questions.map((question, index) => (
            <QuestionEditor
              key={question.id}
              question={question}
              onChange={(next) => setQuestions(replaceAt(category.questions, index, next))}
              onDelete={() => handleDeleteQuestion(index)}
              onMoveUp={
                index > 0
                  ? () => setQuestions(moveItem(category.questions, index, index - 1))
                  : undefined
              }
              onMoveDown={
                index < lastIndex
                  ? () => setQuestions(moveItem(category.questions, index, index + 1))
                  : undefined
              }
            />
          ))}
          <button
            type="button"
            onClick={handleAddQuestion}
            className="rounded-md px-3 py-1 text-sm text-blue-700 hover:bg-blue-50"
          >
            + Питання
          </button>
        </div>
      )}
    </div>
  )
}

export default CategoryEditor

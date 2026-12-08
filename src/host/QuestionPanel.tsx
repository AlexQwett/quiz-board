import {
  cancelQuestion,
  closeQuestion,
  currentRound,
  findCategoryOf,
  findQuestion,
  markAnswer,
  questionValue,
  showAnswer,
} from '../game/session'
import type { GameSession } from '../types'
import ContentSummary from './ContentSummary'
import { SPECIAL_MARKS, SPECIAL_NAMES } from './specialMarks'
import type { UpdateSession } from './updateSession'

interface QuestionPanelProps {
  session: GameSession
  update: UpdateSession
}

/** An open question: content, answer (always visible to the host) and controls. */
function QuestionPanel({ session, update }: QuestionPanelProps) {
  const { phase } = session
  if (phase.type !== 'question') return null

  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const category = findCategoryOf(session, phase.questionId)
  if (!round || !question) return null

  const value = questionValue(question, round)
  const someoneCorrect = phase.results.some((r) => r.correct)

  return (
    <section className="space-y-6">
      <div>
        <p className="text-slate-400">
          {category?.title || 'Без назви'} ·{' '}
          <span className="font-bold text-yellow-400">{value}</span>
        </p>
        {question.specialType !== 'normal' && (
          <p className="mt-1 text-sm text-orange-300">
            {SPECIAL_MARKS[question.specialType]} {SPECIAL_NAMES[question.specialType]} — поки
            грається як звичайне питання (особливі питання — етап 5).
          </p>
        )}
      </div>

      <div className="rounded-lg bg-slate-800 p-4">
        <h3 className="mb-2 text-sm font-medium text-slate-400 uppercase">Питання</h3>
        <ContentSummary content={question.question} />
      </div>

      <div className="rounded-lg border border-green-700 bg-slate-800 p-4">
        <h3 className="mb-2 text-sm font-medium text-green-400 uppercase">
          Відповідь {phase.answerShown ? '(показано на екрані)' : '(бачиш лише ти)'}
        </h3>
        <ContentSummary content={question.answer} />
      </div>

      <div>
        <h3 className="mb-2 font-semibold text-slate-300">Хто відповідає</h3>
        <ul className="space-y-2">
          {session.participants.map((p) => {
            const result = phase.results.find((r) => r.participantId === p.id)
            const disabled = result !== undefined || someoneCorrect
            return (
              <li key={p.id} className="flex items-center gap-3">
                <span className="w-40 truncate">{p.name}</span>
                {result ? (
                  <span className={result.correct ? 'text-green-400' : 'text-red-400'}>
                    {result.correct ? '✓ Правильно' : '✗ Неправильно'} ({result.points > 0 ? '+' : ''}
                    {result.points})
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => update((s) => markAnswer(s, p.id, true))}
                      disabled={disabled}
                      className="rounded-md bg-green-700 px-3 py-1 font-semibold hover:bg-green-600 disabled:opacity-30"
                    >
                      ✓ Правильно
                    </button>
                    <button
                      type="button"
                      onClick={() => update((s) => markAnswer(s, p.id, false))}
                      disabled={disabled}
                      className="rounded-md bg-red-700 px-3 py-1 font-semibold hover:bg-red-600 disabled:opacity-30"
                    >
                      ✗ Неправильно
                    </button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => update(showAnswer)}
          disabled={phase.answerShown}
          className="rounded-lg bg-blue-700 px-4 py-2 font-semibold hover:bg-blue-600 disabled:opacity-40"
        >
          Показати відповідь
        </button>
        <button
          type="button"
          onClick={() => update(closeQuestion)}
          className="rounded-lg bg-yellow-500 px-4 py-2 font-semibold text-slate-900 hover:bg-yellow-400"
        >
          Закрити питання
        </button>
        {phase.results.length === 0 && (
          <button
            type="button"
            onClick={() => update(cancelQuestion)}
            className="rounded-lg px-4 py-2 text-slate-300 hover:bg-slate-800"
          >
            ← До поля без зарахування
          </button>
        )}
      </div>
    </section>
  )
}

export default QuestionPanel

import {
  currentFinalQuestion,
  isFinalQuestionMarked,
  isLastFinalQuestion,
  markFinalAnswer,
  nextFinalQuestion,
  showAnswer,
} from '../game/session'
import type { GameSession } from '../types'
import AudioControls from './AudioControls'
import ContentSummary from './ContentSummary'
import FinalBets from './FinalBets'
import type { UpdateSession } from './updateSession'

interface FinalPanelProps {
  session: GameSession
  update: UpdateSession
  /** The display reported that the browser blocked the sound. */
  audioBlocked: boolean
}

/** A final question: bets first, then the question and marking every participant. */
function FinalPanel({ session, update, audioBlocked }: FinalPanelProps) {
  const { phase } = session
  const question = currentFinalQuestion(session)
  if (phase.type !== 'final' || !question) return null

  const total = session.game.finalQuestions?.length ?? 0
  const revealed = phase.stage === 'question'
  const allMarked = isFinalQuestionMarked(session)

  return (
    <section className="space-y-6">
      <div>
        <p className="text-slate-400">
          Фінал · питання {phase.questionIndex + 1} з {total}
        </p>
        <h2 className="text-2xl font-semibold text-yellow-400">{question.topic || 'Без теми'}</h2>
      </div>

      {!revealed && (
        // key: a new question starts with empty bet inputs.
        <FinalBets key={question.id} session={session} bets={phase.bets} update={update} />
      )}

      <div className="rounded-lg bg-slate-800 p-4">
        <h3 className="mb-2 text-sm font-medium text-slate-400 uppercase">
          Питання {revealed ? '(показано на екрані)' : '(бачиш лише ти)'}
        </h3>
        <ContentSummary content={question.question} />
      </div>

      <div className="rounded-lg border border-green-700 bg-slate-800 p-4">
        <h3 className="mb-2 text-sm font-medium text-green-400 uppercase">
          Відповідь {phase.answerShown ? '(показано на екрані)' : '(бачиш лише ти)'}
        </h3>
        <ContentSummary content={question.answer} />
      </div>

      <AudioControls session={session} update={update} blocked={audioBlocked} />

      {revealed && (
        <>
          <div>
            <h3 className="mb-2 font-semibold text-slate-300">Відповіді гравців</h3>
            <ul className="space-y-2">
              {phase.bets.map(({ participantId, stake }) => {
                const name = session.participants.find((p) => p.id === participantId)?.name
                const result = phase.results.find((r) => r.participantId === participantId)
                return (
                  <li key={participantId} className="flex flex-wrap items-center gap-3">
                    <span className="w-40 truncate">{name}</span>
                    <span className="w-24 text-orange-300 tabular-nums">на кону {stake}</span>
                    <button
                      type="button"
                      onClick={() => update((s) => markFinalAnswer(s, participantId, true))}
                      disabled={result !== undefined}
                      className="rounded-md bg-green-700 px-3 py-1 font-semibold hover:bg-green-600 disabled:opacity-30"
                    >
                      ✓ Правильно
                    </button>
                    <button
                      type="button"
                      onClick={() => update((s) => markFinalAnswer(s, participantId, false))}
                      disabled={result !== undefined}
                      className="rounded-md bg-red-700 px-3 py-1 font-semibold hover:bg-red-600 disabled:opacity-30"
                    >
                      ✗ Неправильно
                    </button>
                    {result && (
                      <span className={result.correct ? 'text-green-400' : 'text-red-400'}>
                        {result.correct ? '✓ +' : '✗ '}
                        {result.points}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              onClick={() => update(nextFinalQuestion)}
              disabled={!allMarked}
              className="rounded-lg bg-yellow-500 px-4 py-2 font-semibold text-slate-900 hover:bg-yellow-400 disabled:opacity-40"
            >
              {isLastFinalQuestion(session) ? 'Фінальне табло →' : 'Наступне питання →'}
            </button>
            {!allMarked && (
              <span className="text-sm text-slate-400">Спершу познач усіх, хто ставив.</span>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default FinalPanel

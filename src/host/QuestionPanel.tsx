import {
  cancelQuestion,
  closeQuestion,
  currentRound,
  findCategoryOf,
  findQuestion,
  isQuestionRevealed,
  markAnswer,
  questionValue,
  showAnswer,
} from '../game/session'
import type { GameSession } from '../types'
import AudioControls from './AudioControls'
import ContentSummary from './ContentSummary'
import FramePanel from './FramePanel'
import ResponderSetup from './ResponderSetup'
import { SPECIAL_MARKS, SPECIAL_NAMES } from './specialMarks'
import type { UpdateSession } from './updateSession'

interface QuestionPanelProps {
  session: GameSession
  update: UpdateSession
  /** The display reported that the browser blocked the sound. */
  audioBlocked: boolean
}

/** An open question: content, answer (always visible to the host) and controls. */
function QuestionPanel({ session, update, audioBlocked }: QuestionPanelProps) {
  const { phase } = session
  if (phase.type !== 'question') return null

  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const category = findCategoryOf(session, phase.questionId)
  if (!round || !question) return null

  const value = questionValue(question, round)
  const someoneCorrect = phase.results.some((r) => r.correct)
  const { special } = phase
  const responder = special?.responder ?? null
  const revealed = isQuestionRevealed(session)

  // Normal question: everyone until someone is correct (repeat attempts allowed).
  // Special question: only the responder, one attempt.
  const answerers = special
    ? session.participants.filter((p) => p.id === responder?.participantId)
    : session.participants
  const canAnswer = special ? phase.results.length === 0 : !someoneCorrect
  const responderName = session.participants.find((p) => p.id === responder?.participantId)?.name

  return (
    <section className="space-y-6">
      <div>
        <p className="text-slate-400">
          {category?.title || 'Без назви'} ·{' '}
          <span className="font-bold text-yellow-400">{value}</span>
        </p>
        {special && responder && (
          <p className="mt-1 text-orange-300">
            {SPECIAL_MARKS[special.type]} {SPECIAL_NAMES[special.type]}: відповідає{' '}
            <b>{responderName}</b>, на кону <b>{responder.stake}</b>
          </p>
        )}
      </div>

      {special && !responder && (
        <ResponderSetup session={session} special={special} value={value} update={update} />
      )}

      <div className="rounded-lg bg-slate-800 p-4">
        <h3 className="mb-2 text-sm font-medium text-slate-400 uppercase">Питання</h3>
        <ContentSummary content={question.question} />
      </div>

      {question.question.type === 'frame' && revealed && (
        <FramePanel session={session} frameId={phase.frameId} update={update} />
      )}

      <div className="rounded-lg border border-green-700 bg-slate-800 p-4">
        <h3 className="mb-2 text-sm font-medium text-green-400 uppercase">
          Відповідь {phase.answerShown ? '(показано на екрані)' : '(бачиш лише ти)'}
        </h3>
        <ContentSummary content={question.answer} />
      </div>

      <AudioControls session={session} update={update} blocked={audioBlocked} />

      {revealed && (
        <div>
          <h3 className="mb-2 font-semibold text-slate-300">Хто відповідає</h3>
          <ul className="space-y-2">
            {answerers.map((p) => {
              // All attempts of this participant, in order (several wrong ones are possible).
              const attempts = phase.results.filter((r) => r.participantId === p.id)
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-3">
                  <span className="w-40 truncate">{p.name}</span>
                  <button
                    type="button"
                    onClick={() => update((s) => markAnswer(s, p.id, true))}
                    disabled={!canAnswer}
                    className="rounded-md bg-green-700 px-3 py-1 font-semibold hover:bg-green-600 disabled:opacity-30"
                  >
                    ✓ Правильно
                  </button>
                  <button
                    type="button"
                    onClick={() => update((s) => markAnswer(s, p.id, false))}
                    disabled={!canAnswer}
                    className="rounded-md bg-red-700 px-3 py-1 font-semibold hover:bg-red-600 disabled:opacity-30"
                  >
                    ✗ Неправильно
                  </button>
                  {attempts.map((r, i) => (
                    <span key={i} className={r.correct ? 'text-green-400' : 'text-red-400'}>
                      {r.correct ? '✓' : '✗'} {r.points > 0 ? '+' : ''}
                      {r.points}
                    </span>
                  ))}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => update(showAnswer)}
          disabled={phase.answerShown || !revealed}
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

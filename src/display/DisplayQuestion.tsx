import { currentRound, findCategoryOf, findQuestion, questionValue } from '../game/session'
import type { GameSession } from '../types'
import DisplayContent from './DisplayContent'

/** Open question on the whole screen; the answer appears when the host shows it. */
function DisplayQuestion({ session }: { session: GameSession }) {
  const { phase } = session
  if (phase.type !== 'question') return null

  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const category = findCategoryOf(session, phase.questionId)
  if (!round || !question) return null

  return (
    <div className="flex h-full flex-col p-[3vh] text-center">
      <p className="mb-[2vh] text-[min(2.5vw,4vh)] font-semibold text-blue-200 uppercase">
        {category?.title} ·{' '}
        <span className="text-yellow-400">{questionValue(question, round)}</span>
      </p>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <DisplayContent content={question.question} />
      </div>

      {phase.answerShown && (
        <div className="mt-[2vh] flex max-h-[50%] min-h-0 flex-col items-center rounded-xl border-4 border-yellow-400 bg-blue-950/70 p-[2vh]">
          <p className="mb-[1vh] text-[min(2vw,3.5vh)] font-semibold text-yellow-400 uppercase">
            Відповідь
          </p>
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
            <DisplayContent content={question.answer} />
          </div>
        </div>
      )}
    </div>
  )
}

export default DisplayQuestion

import {
  activeAudio,
  currentRound,
  findCategoryOf,
  findQuestion,
  questionValue,
} from '../game/session'
import type { DisplayMessage } from '../sync/channel'
import type { Content, GameSession } from '../types'
import DisplayContent, { type AudioControl } from './DisplayContent'

interface DisplayQuestionProps {
  session: GameSession
  send: (message: DisplayMessage) => void
}

/** Open question on the whole screen; the answer appears when the host shows it. */
function DisplayQuestion({ session, send }: DisplayQuestionProps) {
  const { phase } = session
  if (phase.type !== 'question') return null

  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const category = findCategoryOf(session, phase.questionId)
  if (!round || !question) return null

  // Only the content whose audio is active gets the player.
  const active = activeAudio(session)
  const audioFor = (content: Content): AudioControl | undefined =>
    content === active
      ? {
          state: phase.audio,
          onStatus: (status, playId) => send({ type: 'audio-status', status, playId }),
        }
      : undefined

  return (
    <div className="flex h-full flex-col p-[3vh] text-center">
      <p className="mb-[2vh] text-[min(2.5vw,4vh)] font-semibold text-blue-200 uppercase">
        {category?.title} ·{' '}
        <span className="text-yellow-400">{questionValue(question, round)}</span>
      </p>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <DisplayContent content={question.question} audio={audioFor(question.question)} />
      </div>

      {phase.answerShown && (
        <div className="mt-[2vh] flex max-h-[50%] min-h-0 flex-col items-center rounded-xl border-4 border-yellow-400 bg-blue-950/70 p-[2vh]">
          <p className="mb-[1vh] text-[min(2vw,3.5vh)] font-semibold text-yellow-400 uppercase">
            Відповідь
          </p>
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
            <DisplayContent content={question.answer} audio={audioFor(question.answer)} />
          </div>
        </div>
      )}
    </div>
  )
}

export default DisplayQuestion

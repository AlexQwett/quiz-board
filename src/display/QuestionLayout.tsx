import type { ReactNode } from 'react'
import { activeAudio, openedQuestion } from '../game/session'
import type { DisplayMessage } from '../sync/channel'
import type { Content, GameSession } from '../types'
import DisplayContent, { type AudioControl } from './DisplayContent'
import DisplayFrame from './DisplayFrame'

interface QuestionLayoutProps {
  session: GameSession
  send: (message: DisplayMessage) => void
  /** The line above the question: category and value, or the final's topic. */
  header: ReactNode
}

/** A revealed question on the whole screen (from the board or the final), with its answer once shown. */
function QuestionLayout({ session, send, header }: QuestionLayoutProps) {
  const { phase } = session
  const question = openedQuestion(session)
  if (!('audio' in phase) || !question) return null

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
      <p className="mb-[2vh] text-[min(2.5vw,4vh)] font-semibold text-stage-muted uppercase">
        {header}
      </p>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        {phase.type === 'question' && question.question.type === 'frame' ? (
          <DisplayFrame session={session} content={question.question} frameId={phase.frameId} />
        ) : (
          <DisplayContent content={question.question} audio={audioFor(question.question)} />
        )}
      </div>

      {phase.answerShown && (
        <div className="mt-[2vh] flex max-h-[50%] min-h-0 flex-col items-center rounded-xl border-4 border-stage-accent bg-stage-deep/70 p-[2vh]">
          <p className="mb-[1vh] text-[min(2vw,3.5vh)] font-semibold text-stage-accent uppercase">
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

export default QuestionLayout

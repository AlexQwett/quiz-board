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
import DisplayFrame from './DisplayFrame'
import Splash from './Splash'

const SPECIAL_SPLASH = { auction: 'Аукціон!', transfer: 'Передача!' } as const

interface DisplayQuestionProps {
  session: GameSession
  send: (message: DisplayMessage) => void
}

/**
 * Open question on the whole screen; the answer appears when the host shows it.
 * A special question shows its splash until the host chooses who answers.
 */
function DisplayQuestion({ session, send }: DisplayQuestionProps) {
  const { phase } = session
  if (phase.type !== 'question') return null

  const round = currentRound(session)
  const question = findQuestion(session, phase.questionId)
  const category = findCategoryOf(session, phase.questionId)
  if (!round || !question) return null

  const value = questionValue(question, round)
  const { special } = phase

  if (special && !special.responder) {
    return (
      <Splash
        title={SPECIAL_SPLASH[special.type]}
        subtitle={`${category?.title ?? ''} · ${value}`}
      />
    )
  }

  const responder = special?.responder
  const responderName = session.participants.find(
    (p) => p.id === responder?.participantId,
  )?.name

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
        {category?.title} ·{' '}
        <span className="text-stage-accent">{responder ? responder.stake : value}</span>
        {special && responderName && (
          <span className="normal-case">
            {' '}
            · {special.type === 'auction' ? 'Аукціон' : 'Передача'}: відповідає{' '}
            <span className="text-stage-accent">{responderName}</span>
          </span>
        )}
      </p>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        {question.question.type === 'frame' ? (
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

export default DisplayQuestion

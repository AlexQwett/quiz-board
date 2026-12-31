import { currentRound, findCategoryOf, findQuestion, questionValue } from '../game/session'
import type { DisplayMessage } from '../sync/channel'
import type { GameSession } from '../types'
import QuestionLayout from './QuestionLayout'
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

  return (
    <QuestionLayout
      session={session}
      send={send}
      header={
        <>
          {category?.title} ·{' '}
          <span className="text-stage-accent">{responder ? responder.stake : value}</span>
          {special && responderName && (
            <span className="normal-case">
              {' '}
              · {special.type === 'auction' ? 'Аукціон' : 'Передача'}: відповідає{' '}
              <span className="text-stage-accent">{responderName}</span>
            </span>
          )}
        </>
      }
    />
  )
}

export default DisplayQuestion

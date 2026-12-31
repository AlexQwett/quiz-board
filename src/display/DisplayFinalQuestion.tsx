import { currentFinalQuestion } from '../game/session'
import type { DisplayMessage } from '../sync/channel'
import type { GameSession } from '../types'
import IntroStep from './IntroStep'
import QuestionLayout from './QuestionLayout'

interface DisplayFinalQuestionProps {
  session: GameSession
  send: (message: DisplayMessage) => void
}

/**
 * A question of the final: its topic while bets are made, then the question.
 * Who has already bet is shown on the scoreboard, without the amounts.
 */
function DisplayFinalQuestion({ session, send }: DisplayFinalQuestionProps) {
  const { phase } = session
  const question = currentFinalQuestion(session)
  if (phase.type !== 'final' || !question) return null

  const topic = question.topic || `Питання ${phase.questionIndex + 1}`

  if (phase.stage === 'question') {
    return (
      <QuestionLayout
        session={session}
        send={send}
        header={
          <>
            Фінал · <span className="text-stage-accent">{topic}</span>
          </>
        }
      />
    )
  }

  const total = session.game.finalQuestions?.length ?? 0
  return (
    // key: the next question is a new element, so its animation plays again.
    <IntroStep key={question.id}>
      <div className="flex h-full flex-col items-center justify-center gap-[3vh] p-[4vh] text-center">
        <p className="text-[min(5vw,8vh)] font-extrabold text-white uppercase">Фінал!</p>
        <h1 className="max-w-full text-[min(7vw,12vh)] leading-tight font-extrabold wrap-break-word text-stage-accent drop-shadow-lg">
          {topic}
        </h1>
        <p className="text-[min(3vw,5vh)] text-stage-muted">
          {total > 1 && `${phase.questionIndex + 1} з ${total} · `}Робіть ставки
        </p>
      </div>
    </IntroStep>
  )
}

export default DisplayFinalQuestion

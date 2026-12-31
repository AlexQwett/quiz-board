import type { GameSession, Participant } from '../types'

/**
 * Participants at the bottom of the screen. The active one is highlighted;
 * during a question those who answered are tinted by their latest attempt:
 * green (correct) or red (wrong).
 * In the final nobody is active; cards show who has bet, and those who
 * don't play the question are dimmed.
 */
function DisplayScoreboard({ session }: { session: GameSession }) {
  const { phase } = session
  const results = 'results' in phase ? phase.results : []

  return (
    <div className="flex justify-center gap-[1.5vw] bg-stage-deep/80 px-[2vw] py-[1.5vh]">
      {session.participants.map((p) => {
        // Colour of the participant's latest attempt at this question.
        const result = results.filter((r) => r.participantId === p.id).at(-1)
        const active = phase.type !== 'final' && p.id === session.activeParticipantId
        const background = result
          ? result.correct
            ? 'bg-stage-correct'
            : 'bg-stage-wrong'
          : 'bg-stage-card'
        const finalStatus = finalStatusOf(session, p)
        return (
          <div
            key={p.id}
            className={`min-w-0 flex-1 basis-0 rounded-lg px-[1vw] py-[1vh] text-center transition-colors ${background} ${
              active ? 'ring-[0.5vh] ring-stage-accent' : ''
            } ${finalStatus === 'не грає' ? 'opacity-40' : ''}`}
          >
            <div className="truncate text-[min(2vw,3.5vh)] font-semibold text-white">{p.name}</div>
            <div className="text-[min(3vw,5vh)] font-extrabold text-stage-accent tabular-nums">
              {p.score}
            </div>
            {finalStatus !== null && (
              <div className="truncate text-[min(1.6vw,2.8vh)] font-semibold text-white">
                {finalStatus}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Line under the score in the final; null in other phases.
 * The bet amount stays secret until the answer is marked.
 */
function finalStatusOf(session: GameSession, participant: Participant): string | null {
  const { phase } = session
  if (phase.type !== 'final') return null

  const result = phase.results.find((r) => r.participantId === participant.id)
  if (result) return `${result.points > 0 ? '+' : ''}${result.points}`

  const bet = phase.bets.find((b) => b.participantId === participant.id)
  if (phase.stage === 'question') return bet ? '✓ ставка' : 'не грає'
  if (participant.score <= 0) return 'не грає'
  // A bet above a corrected score has to be made again.
  return bet && bet.stake <= participant.score ? '✓ ставка' : 'думає…'
}

export default DisplayScoreboard

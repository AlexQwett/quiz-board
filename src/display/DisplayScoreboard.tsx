import type { GameSession } from '../types'

/**
 * Participants at the bottom of the screen. The active one is highlighted;
 * during a question those who answered are tinted by their latest attempt:
 * green (correct) or red (wrong).
 */
function DisplayScoreboard({ session }: { session: GameSession }) {
  const results = session.phase.type === 'question' ? session.phase.results : []

  return (
    <div className="flex justify-center gap-[1.5vw] bg-stage-deep/80 px-[2vw] py-[1.5vh]">
      {session.participants.map((p) => {
        // Colour of the participant's latest attempt at this question.
        const result = results.filter((r) => r.participantId === p.id).at(-1)
        const active = p.id === session.activeParticipantId
        const background = result
          ? result.correct
            ? 'bg-stage-correct'
            : 'bg-stage-wrong'
          : 'bg-stage-card'
        return (
          <div
            key={p.id}
            className={`min-w-0 flex-1 basis-0 rounded-lg px-[1vw] py-[1vh] text-center transition-colors ${background} ${
              active ? 'ring-[0.5vh] ring-stage-accent' : ''
            }`}
          >
            <div className="truncate text-[min(2vw,3.5vh)] font-semibold text-white">{p.name}</div>
            <div className="text-[min(3vw,5vh)] font-extrabold text-stage-accent tabular-nums">
              {p.score}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default DisplayScoreboard

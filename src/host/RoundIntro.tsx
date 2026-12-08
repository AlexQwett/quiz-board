import { currentRound, showBoard } from '../game/session'
import type { GameSession } from '../types'
import type { UpdateSession } from './updateSession'

interface RoundIntroProps {
  session: GameSession
  update: UpdateSession
}

/** Round splash: the display shows the round title; the host moves on to the board. */
function RoundIntro({ session, update }: RoundIntroProps) {
  const round = currentRound(session)

  return (
    <section>
      <p className="text-slate-400">
        Раунд {session.roundIndex + 1} з {session.game.rounds.length}
      </p>
      <h2 className="mb-2 text-4xl font-bold">{round?.title || 'Без назви'}</h2>
      {round && round.multiplier !== 1 && (
        <p className="mb-4 text-xl text-yellow-400">Бали ×{round.multiplier}</p>
      )}
      <button
        type="button"
        onClick={() => update(showBoard)}
        className="mt-4 rounded-lg bg-yellow-500 px-6 py-3 text-lg font-bold text-slate-900 hover:bg-yellow-400"
      >
        До поля →
      </button>
    </section>
  )
}

export default RoundIntro

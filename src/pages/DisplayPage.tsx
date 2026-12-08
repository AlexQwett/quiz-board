import DisplayBoard from '../display/DisplayBoard'
import DisplayFinal from '../display/DisplayFinal'
import DisplayQuestion from '../display/DisplayQuestion'
import DisplayScoreboard from '../display/DisplayScoreboard'
import Splash from '../display/Splash'
import { currentRound } from '../game/session'
import { useDisplaySync } from '../sync/useSync'
import type { DisplayMessage } from '../sync/channel'
import type { GameSession } from '../types'

/** The game screen for players: only shows what the host sends. */
function DisplayPage() {
  const { state: session, send } = useDisplaySync()

  return (
    // Fixed to the window size: nothing scrolls on the shared screen.
    <main className="flex h-screen flex-col overflow-hidden bg-gradient-to-b from-blue-800 to-blue-950 select-none">
      {session === null ? (
        <Splash title="Quiz Board" subtitle="Очікуємо початку гри…" />
      ) : (
        <>
          <div className="relative min-h-0 flex-1">
            <PhaseView session={session} send={send} />
            {session.paused && (
              <div className="absolute inset-0 bg-blue-950/95">
                <Splash title="Пауза" />
              </div>
            )}
          </div>
          {showsScoreboard(session) && <DisplayScoreboard session={session} />}
        </>
      )}
    </main>
  )
}

function showsScoreboard(session: GameSession): boolean {
  const { type } = session.phase
  return type === 'round-intro' || type === 'board' || type === 'question'
}

interface PhaseViewProps {
  session: GameSession
  send: (message: DisplayMessage) => void
}

function PhaseView({ session, send }: PhaseViewProps) {
  switch (session.phase.type) {
    case 'lobby':
      return <Lobby session={session} />
    case 'round-intro': {
      const round = currentRound(session)
      return (
        <Splash
          title={round?.title || `Раунд ${session.roundIndex + 1}`}
          subtitle={round && round.multiplier !== 1 ? `Бали ×${round.multiplier}` : undefined}
        />
      )
    }
    case 'board':
      return <DisplayBoard session={session} />
    case 'question':
      return <DisplayQuestion session={session} send={send} />
    case 'finished':
      return <DisplayFinal session={session} />
  }
}

/** Before the start: game title and who is playing. */
function Lobby({ session }: { session: GameSession }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4vh] p-[4vh] text-center">
      <h1 className="text-[min(8vw,12vh)] font-extrabold text-yellow-400">{session.game.title}</h1>
      {session.participants.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-[1.5vw]">
          {session.participants.map((p) => (
            <li
              key={p.id}
              className="rounded-xl bg-blue-700 px-[2vw] py-[1.5vh] text-[min(3vw,5vh)] font-semibold text-white"
            >
              {p.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default DisplayPage

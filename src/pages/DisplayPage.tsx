import CategoryIntro from '../display/CategoryIntro'
import DisplayBoard from '../display/DisplayBoard'
import DisplayFinal from '../display/DisplayFinal'
import DisplayFinalQuestion from '../display/DisplayFinalQuestion'
import DisplayQuestion from '../display/DisplayQuestion'
import DisplayScoreboard from '../display/DisplayScoreboard'
import IntroStep from '../display/IntroStep'
import PauseSplash from '../display/PauseSplash'
import Splash from '../display/Splash'
import { ThemeBackground, ThemeTopStrip } from '../display/ThemeDecor'
import { currentRound } from '../game/session'
import { useDisplaySync } from '../sync/useSync'
import type { DisplayMessage } from '../sync/channel'
import type { GameSession } from '../types'

/** The game screen for players: only shows what the host sends. */
function DisplayPage() {
  const { state: session, send } = useDisplaySync()
  const theme = session?.theme ?? 'classic'

  return (
    // Fixed to the window size: nothing scrolls on the shared screen.
    // data-theme switches the stage-* colours (see src/index.css).
    <main
      data-theme={theme}
      className="relative flex h-screen flex-col overflow-hidden bg-gradient-to-b from-stage-from to-stage-to select-none"
    >
      <ThemeBackground theme={theme} />
      {session === null ? (
        <div className="relative flex-1">
          <Splash title="Quiz Board" subtitle="Очікуємо початку гри…" />
        </div>
      ) : (
        // relative: the content is drawn above the theme background (snow).
        <div className="relative flex min-h-0 flex-1 flex-col">
          <ThemeTopStrip theme={theme} />
          <div className="relative min-h-0 flex-1">
            <PhaseView session={session} send={send} />
            {session.pause && <PauseSplash pause={session.pause} />}
          </div>
          {showsScoreboard(session) && <DisplayScoreboard session={session} />}
        </div>
      )}
    </main>
  )
}

function showsScoreboard(session: GameSession): boolean {
  const { type } = session.phase
  return type === 'round-intro' || type === 'board' || type === 'question' || type === 'final'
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
      const { categoryIndex } = session.phase
      const category = categoryIndex === null ? undefined : round?.categories[categoryIndex]
      if (round && category && categoryIndex !== null) {
        return (
          // key: a new step is a new element, so its animation plays again.
          <IntroStep key={category.id}>
            <CategoryIntro
              title={category.title}
              number={categoryIndex + 1}
              total={round.categories.length}
            />
          </IntroStep>
        )
      }
      return (
        <IntroStep key="round-title">
          <Splash
            title={round?.title || `Раунд ${session.roundIndex + 1}`}
            subtitle={round && round.multiplier !== 1 ? `Бали ×${round.multiplier}` : undefined}
          />
        </IntroStep>
      )
    }
    case 'board':
      return <DisplayBoard session={session} />
    case 'question':
      return <DisplayQuestion session={session} send={send} />
    case 'final':
      return <DisplayFinalQuestion session={session} send={send} />
    case 'finished':
      return <DisplayFinal session={session} />
  }
}

/** Before the start: game title and who is playing. */
function Lobby({ session }: { session: GameSession }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4vh] p-[4vh] text-center">
      <h1 className="text-[min(8vw,12vh)] font-extrabold text-stage-accent">{session.game.title}</h1>
      {session.participants.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-[1.5vw]">
          {session.participants.map((p) => (
            <li
              key={p.id}
              className="rounded-xl bg-stage-cell px-[2vw] py-[1.5vh] text-[min(3vw,5vh)] font-semibold text-white"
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

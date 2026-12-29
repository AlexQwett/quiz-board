import { getFrame } from '../db'
import { timingChooser } from '../game/session'
import { useMediaUrl } from '../media/useMediaUrl'
import type { FrameContent, GameSession, Id } from '../types'
import DisplayContent from './DisplayContent'

interface DisplayFrameProps {
  session: GameSession
  content: FrameContent
  /** null = the host has not shown a frame yet. */
  frameId: Id | null
}

/** Movie frame question: the prompt and who names the time, then the frame itself. */
function DisplayFrame({ session, content, frameId }: DisplayFrameProps) {
  if (frameId) return <Frame frameId={frameId} />

  const chooser = timingChooser(session)
  return (
    <div className="flex flex-col items-center gap-[4vh]">
      <p className="text-[min(10vw,16vh)] leading-none">🎬</p>
      <DisplayContent content={content} />
      {chooser && (
        <p className="text-[min(3vw,5vh)] text-stage-muted">
          Таймінг називає <span className="font-bold text-stage-accent">{chooser.name}</span>
        </p>
      )}
    </div>
  )
}

function Frame({ frameId }: { frameId: Id }) {
  const media = useMediaUrl(frameId, getFrame)
  if (media.status !== 'ready') return null
  return (
    <img
      src={media.url}
      alt=""
      className="min-h-0 max-w-full flex-1 rounded-lg object-contain shadow-2xl"
    />
  )
}

export default DisplayFrame

import { getBreakImage } from '../db'
import { useMediaUrl } from '../media/useMediaUrl'
import type { Id, PauseState } from '../types'
import Splash from './Splash'

/** Covers the game screen while the game is stopped: "Пауза" or "Перекур". */
function PauseSplash({ pause }: { pause: PauseState }) {
  return (
    <div className="absolute inset-0 bg-stage-deep/95">
      {pause.type === 'pause' ? <Splash title="Пауза" /> : <SmokeBreak imageId={pause.imageId} />}
    </div>
  )
}

function SmokeBreak({ imageId }: { imageId: Id | null }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[3vh] p-[4vh] text-center">
      <h1 className="text-[min(9vw,14vh)] leading-tight font-extrabold text-stage-accent drop-shadow-lg">
        🚬 Перекур
      </h1>
      {imageId ? (
        // key: a new picture starts loading from scratch, without showing the old one.
        <BreakImage key={imageId} imageId={imageId} />
      ) : (
        <p className="text-[min(12vw,20vh)]">☕🍪</p>
      )}
      <p className="text-[min(3vw,5vh)] text-stage-muted">Скоро продовжимо</p>
    </div>
  )
}

function BreakImage({ imageId }: { imageId: Id }) {
  const media = useMediaUrl(imageId, getBreakImage)
  // While loading (or if the picture was deleted) keep the space, show nothing.
  if (media.status !== 'ready') return <div className="min-h-0 flex-1" />
  return (
    <img
      src={media.url}
      alt=""
      className="min-h-0 max-w-full flex-1 rounded-xl object-contain shadow-2xl"
    />
  )
}

export default PauseSplash

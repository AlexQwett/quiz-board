import { listBreakImages } from '../db'
import { resume, startPause } from '../game/session'
import type { GameSession, Id } from '../types'
import type { UpdateSession } from './updateSession'

interface PauseBarProps {
  session: GameSession
  update: UpdateSession
}

/**
 * A random smoke break picture, if possible not the one shown now.
 * null when no pictures are uploaded.
 */
async function pickBreakImage(current: Id | null): Promise<Id | null> {
  const ids = (await listBreakImages()).map((image) => image.id)
  const others = ids.length > 1 ? ids.filter((id) => id !== current) : ids
  if (others.length === 0) return null
  return others[Math.floor(Math.random() * others.length)]
}

/** Pause / smoke break controls above the game panel. */
function PauseBar({ session, update }: PauseBarProps) {
  const { pause } = session

  async function handleSmokeBreak() {
    const current = pause?.type === 'smoke-break' ? pause.imageId : null
    const imageId = await pickBreakImage(current)
    update((s) => startPause(s, { type: 'smoke-break', imageId }))
  }

  const buttonClass = 'rounded-md bg-slate-900/40 px-3 py-1 font-semibold hover:bg-slate-900/60'

  return (
    <div
      className={`mb-6 flex items-center justify-between gap-4 rounded-lg px-4 py-2 ${
        pause === null ? 'bg-slate-800' : pause.type === 'pause' ? 'bg-orange-600' : 'bg-emerald-700'
      }`}
    >
      <span>
        {pause === null && 'Гра йде'}
        {pause?.type === 'pause' && '⏸ Пауза — на екрані гри заставка «Пауза»'}
        {pause?.type === 'smoke-break' &&
          (pause.imageId
            ? '🚬 Перекур — на екрані гри заставка з картинкою'
            : '🚬 Перекур — картинок немає, додай їх у лобі перед наступною грою')}
      </span>
      <div className="flex shrink-0 gap-2">
        {pause === null ? (
          <>
            <button
              type="button"
              onClick={() => update((s) => startPause(s, { type: 'pause' }))}
              className={buttonClass}
            >
              ⏸ Пауза
            </button>
            <button type="button" onClick={handleSmokeBreak} className={buttonClass}>
              🚬 Перекур
            </button>
          </>
        ) : (
          <>
            {pause.type === 'smoke-break' && pause.imageId && (
              <button type="button" onClick={handleSmokeBreak} className={buttonClass}>
                🔀 Інша картинка
              </button>
            )}
            <button type="button" onClick={() => update(resume)} className={buttonClass}>
              ▶ Продовжити
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default PauseBar

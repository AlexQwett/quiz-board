import { activeAudio, findQuestion, pauseAudio, playAudio, restartAudio } from '../game/session'
import type { GameSession } from '../types'
import type { UpdateSession } from './updateSession'

interface AudioControlsProps {
  session: GameSession
  update: UpdateSession
  /** The display reported that the browser blocked the sound. */
  blocked: boolean
}

/** Play / pause / restart of the question's (or answer's) audio on the game screen. */
function AudioControls({ session, update, blocked }: AudioControlsProps) {
  const { phase } = session
  const audio = activeAudio(session)
  if (phase.type !== 'question' || !audio) return null

  const isAnswerAudio = audio === findQuestion(session, phase.questionId)?.answer
  const { playing } = phase.audio

  return (
    <div className="rounded-lg border border-blue-700 bg-slate-800 p-4">
      <h3 className="mb-3 text-sm font-medium text-blue-300 uppercase">
        🔊 Аудіо {isAnswerAudio ? 'відповіді' : 'питання'}{' '}
        <span className="normal-case">— {playing ? 'грає' : 'зупинено'}</span>
      </h3>
      <div className="flex flex-wrap gap-2">
        {playing ? (
          <button
            type="button"
            onClick={() => update(pauseAudio)}
            className="rounded-lg bg-slate-600 px-4 py-2 font-semibold hover:bg-slate-500"
          >
            ⏸ Пауза
          </button>
        ) : (
          <button
            type="button"
            onClick={() => update(playAudio)}
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold hover:bg-blue-600"
          >
            ▶ Грати
          </button>
        )}
        <button
          type="button"
          onClick={() => update(restartAudio)}
          className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600"
        >
          ⏮ З початку
        </button>
      </div>
      {blocked && playing && (
        <p className="mt-3 rounded-md bg-orange-600 px-3 py-2 text-sm">
          Браузер заблокував звук на екрані гри. Клацни один раз по вікну екрана гри — звук
          почнеться.
        </p>
      )}
    </div>
  )
}

export default AudioControls

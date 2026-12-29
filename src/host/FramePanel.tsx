import { useEffect, useRef, useState } from 'react'
import { addFrame, getFrame } from '../db'
import { isPaused, showFrame, timingChooser } from '../game/session'
import { useMediaUrl } from '../media/useMediaUrl'
import type { GameSession, Id } from '../types'
import type { UpdateSession } from './updateSession'

interface FramePanelProps {
  session: GameSession
  /** The frame players see now; null = none yet. */
  frameId: Id | null
  update: UpdateSession
}

/** A pasted screenshot that only the host sees until it is shown to players. */
interface Draft {
  file: File
  url: string
}

/** Movie frame question: paste a screenshot, check it, show it to players. */
function FramePanel({ session, frameId, update }: FramePanelProps) {
  const [draft, setDraft] = useState<Draft | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const chooser = timingChooser(session)

  function handleFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Це не картинка.')
      return
    }
    setError(null)
    setDraft({ file, url: URL.createObjectURL(file) })
  }

  // Ctrl+V anywhere in the host window. Pasting text into inputs works as usual.
  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      const files = Array.from(event.clipboardData?.files ?? [])
      const image = files.find((file) => file.type.startsWith('image/'))
      if (!image) return
      event.preventDefault()
      setError(null)
      setDraft({ file: image, url: URL.createObjectURL(image) })
    }
    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [])

  // Release the preview URL when the draft is replaced, shown or discarded.
  useEffect(() => {
    if (!draft) return
    return () => URL.revokeObjectURL(draft.url)
  }, [draft])

  async function handleShow() {
    if (!draft) return
    setSaving(true)
    try {
      // Save first: the display reads the frame from IndexedDB by its id.
      const id = await addFrame(draft.file)
      update((s) => showFrame(s, id))
      setDraft(null)
    } catch (e) {
      console.error('Failed to save frame', e)
      setError('Не вдалося зберегти кадр.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-blue-700 bg-slate-800 p-4">
      <h3 className="text-sm font-medium text-blue-300 uppercase">Кадр із фільму</h3>
      <p>
        {chooser ? (
          <>
            Таймінг називає <b className="text-yellow-400">{chooser.name}</b>
          </>
        ) : (
          <span className="text-orange-300">
            Активного гравця не обрано — познач у табло, хто називає таймінг.
          </span>
        )}
      </p>

      <div className="flex flex-wrap gap-6">
        {frameId && (
          <div>
            <p className="mb-1 text-sm text-slate-400">Зараз на екрані гри</p>
            <ShownFrame frameId={frameId} />
          </div>
        )}
        {draft && (
          <div>
            <p className="mb-1 text-sm text-orange-300">Новий кадр (бачиш лише ти)</p>
            <img src={draft.url} alt="" className="max-h-48 rounded-md object-contain" />
          </div>
        )}
      </div>

      {!draft && (
        <p className="text-sm text-slate-400">
          Зроби скрін (Win+Shift+S), клацни по цьому вікну й натисни Ctrl+V
          {frameId && ' — новий кадр замінить поточний'}.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {draft && (
          <>
            <button
              type="button"
              onClick={handleShow}
              disabled={saving || isPaused(session)}
              className="rounded-lg bg-yellow-500 px-4 py-2 font-semibold text-slate-900 hover:bg-yellow-400 disabled:opacity-40"
            >
              {frameId ? 'Замінити кадр на екрані' : 'Показати гравцям'}
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              disabled={saving}
              className="rounded-lg px-4 py-2 text-slate-300 hover:bg-slate-700"
            >
              Прибрати
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={saving}
          className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600"
        >
          Обрати файл
        </button>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = '' // allows choosing the same file again
        }}
      />
    </div>
  )
}

function ShownFrame({ frameId }: { frameId: Id }) {
  const media = useMediaUrl(frameId, getFrame)
  if (media.status === 'loading') return <p className="text-sm text-slate-400">Завантаження…</p>
  if (media.status === 'missing') {
    return <p className="text-sm text-red-400">Кадр не знайдено, встав його знову.</p>
  }
  return <img src={media.url} alt="" className="max-h-48 rounded-md object-contain" />
}

export default FramePanel

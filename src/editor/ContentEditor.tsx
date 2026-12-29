import { useRef, useState } from 'react'
import { saveMedia } from '../db'
import { useMediaUrl } from '../media/useMediaUrl'
import type { Content, ContentType, Id } from '../types'

type MediaType = 'image' | 'audio'

const TYPE_LABELS: Record<ContentType, string> = {
  text: 'Текст',
  image: 'Картинка',
  audio: 'Аудіо',
  frame: 'Кадр із фільму',
}

const CONTENT_TYPES = Object.keys(TYPE_LABELS) as ContentType[]

interface ContentEditorProps {
  /** Field label, e.g. "Питання" or "Відповідь". */
  label: string
  content: Content
  onChange: (content: Content) => void
  /** Offer the "movie frame" type (questions only). */
  allowFrame?: boolean
}

/** Text of a text content, the caption of an image/audio, or the prompt of a frame. */
function textOf(content: Content): string {
  return content.text ?? ''
}

/** Editor for a question or an answer: text, image, audio or a movie frame. */
function ContentEditor({ label, content, onChange, allowFrame = false }: ContentEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  // Which media type the open file dialog is for.
  const pickingTypeRef = useRef<MediaType>('image')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function pickFile(type: MediaType) {
    const input = fileInputRef.current
    if (!input) return
    pickingTypeRef.current = type
    input.accept = `${type}/*`
    input.value = '' // allows choosing the same file again
    input.click()
  }

  async function handleFileChosen(file: File | undefined) {
    if (!file) return // dialog was cancelled
    const type = pickingTypeRef.current
    if (!file.type.startsWith(`${type}/`)) {
      setError(type === 'image' ? 'Це не картинка.' : 'Це не аудіофайл.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      const mediaId = await saveMedia(file)
      const caption = textOf(content)
      onChange({ type, mediaId, text: caption === '' ? undefined : caption })
    } catch (e) {
      console.error('Failed to save media', e)
      setError('Не вдалося зберегти файл.')
    } finally {
      setSaving(false)
    }
  }

  function handleTypeClick(type: ContentType) {
    if (type === content.type) return
    setError(null)
    if (type === 'text') {
      // The caption becomes the text; the old file is removed later by cleanup.
      onChange({ type: 'text', text: textOf(content) })
    } else if (type === 'frame') {
      onChange({ type: 'frame', text: textOf(content) || undefined })
    } else {
      pickFile(type)
    }
  }

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500 uppercase">{label}</span>
        <div className="flex overflow-hidden rounded-md border border-slate-300 text-xs">
          {CONTENT_TYPES.filter((type) => type !== 'frame' || allowFrame).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTypeClick(type)}
              disabled={saving}
              className={
                type === content.type
                  ? 'bg-blue-700 px-2 py-0.5 text-white'
                  : 'px-2 py-0.5 text-slate-600 hover:bg-slate-100'
              }
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      {content.type === 'text' ? (
        <textarea
          value={content.text}
          onChange={(e) => onChange({ type: 'text', text: e.target.value })}
          rows={2}
          aria-label={label}
          className="w-full resize-y rounded-md border border-slate-300 px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none"
        />
      ) : content.type === 'frame' ? (
        <div>
          <textarea
            value={textOf(content)}
            onChange={(e) => onChange({ type: 'frame', text: e.target.value || undefined })}
            rows={2}
            placeholder="Підказка, напр.: Назвіть таймінг від 0:00 до 1:52:00"
            aria-label={`${label}: підказка`}
            className="w-full resize-y rounded-md border border-slate-300 px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-500">
            🎬 Кадр додаси на пульті під час гри, коли гравець назве таймінг.
          </p>
        </div>
      ) : (
        <div className="space-y-2 rounded-md border border-slate-300 p-2">
          <MediaPreview type={content.type} mediaId={content.mediaId} />
          <button
            type="button"
            onClick={() => pickFile(content.type === 'image' ? 'image' : 'audio')}
            disabled={saving}
            className="rounded-md bg-slate-200 px-2 py-0.5 text-sm text-slate-800 hover:bg-slate-300"
          >
            Замінити файл
          </button>
          <input
            type="text"
            value={textOf(content)}
            onChange={(e) =>
              onChange({ ...content, text: e.target.value === '' ? undefined : e.target.value })
            }
            placeholder="Підпис (необов'язково)"
            aria-label={`${label}: підпис`}
            className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}

      {saving && <p className="mt-1 text-sm text-slate-500">Збереження файлу…</p>}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}

      <input
        ref={fileInputRef}
        type="file"
        hidden
        onChange={(e) => handleFileChosen(e.target.files?.[0])}
      />
    </div>
  )
}

interface MediaPreviewProps {
  type: MediaType
  mediaId: Id
}

function MediaPreview({ type, mediaId }: MediaPreviewProps) {
  const media = useMediaUrl(mediaId)

  if (media.status === 'loading') {
    return <p className="text-sm text-slate-500">Завантаження…</p>
  }
  if (media.status === 'missing') {
    return <p className="text-sm text-red-600">Файл не знайдено. Обери його знову.</p>
  }
  return (
    <div>
      {type === 'image' ? (
        <img src={media.url} alt="" className="max-h-40 rounded" />
      ) : (
        <audio src={media.url} controls className="w-full" />
      )}
      <p className="mt-1 truncate text-xs text-slate-500">{media.name}</p>
    </div>
  )
}

export default ContentEditor

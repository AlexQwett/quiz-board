import { useMediaUrl } from '../media/useMediaUrl'
import { DEFAULT_FRAME_PROMPT } from '../framePrompt'
import type { Content, Id } from '../types'

/**
 * Compact view of a question or answer for the host:
 * text, an image thumbnail, or an audio label (audio is controlled by AudioControls).
 */
function ContentSummary({ content }: { content: Content }) {
  if (content.type === 'text') {
    return <p className="text-xl whitespace-pre-wrap">{content.text || '—'}</p>
  }

  if (content.type === 'frame') {
    return <p className="text-xl whitespace-pre-wrap">🎬 {content.text || DEFAULT_FRAME_PROMPT}</p>
  }

  return (
    <div className="space-y-2">
      {content.type === 'image' ? (
        <Thumbnail mediaId={content.mediaId} />
      ) : (
        <p className="text-xl text-slate-400">🔊 Аудіо</p>
      )}
      {content.text && <p className="text-xl whitespace-pre-wrap">{content.text}</p>}
    </div>
  )
}

function Thumbnail({ mediaId }: { mediaId: Id }) {
  const media = useMediaUrl(mediaId)

  if (media.status === 'loading') {
    return <p className="text-sm text-slate-400">Завантаження картинки…</p>
  }
  if (media.status === 'missing') {
    return <p className="text-sm text-red-400">🖼 Картинку не знайдено</p>
  }
  return <img src={media.url} alt="" className="max-h-48 rounded-md object-contain" />
}

export default ContentSummary

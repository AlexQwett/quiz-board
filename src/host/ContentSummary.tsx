import type { Content } from '../types'

const MEDIA_LABELS = { image: '🖼 Картинка', audio: '🔊 Аудіо' } as const

/** Short text view of a question or answer for the host. Media preview comes in stage 4. */
function ContentSummary({ content }: { content: Content }) {
  if (content.type === 'text') {
    return <p className="text-xl whitespace-pre-wrap">{content.text || '—'}</p>
  }
  return (
    <p className="text-xl">
      <span className="text-slate-400">{MEDIA_LABELS[content.type]}</span>
      {content.text && <span className="ml-2 whitespace-pre-wrap">{content.text}</span>}
    </p>
  )
}

export default ContentSummary

import type { Content } from '../types'

interface ContentEditorProps {
  /** Field label, e.g. "Питання" or "Відповідь". */
  label: string
  content: Content
  onChange: (content: Content) => void
}

/**
 * Editor for a question or an answer.
 * For now only text; image and audio will be added in the media step.
 */
function ContentEditor({ label, content, onChange }: ContentEditorProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500 uppercase">{label}</span>
      {content.type === 'text' ? (
        <textarea
          value={content.text}
          onChange={(e) => onChange({ type: 'text', text: e.target.value })}
          rows={2}
          className="w-full resize-y rounded-md border border-slate-300 px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none"
        />
      ) : (
        <p className="text-sm text-slate-500">Медіа поки не підтримується в редакторі.</p>
      )}
    </label>
  )
}

export default ContentEditor

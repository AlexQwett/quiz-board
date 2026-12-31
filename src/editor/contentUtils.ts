import type { Content } from '../types'

/** True for a text content with nothing typed in (the default of a new question). */
export function isEmptyContent(content: Content): boolean {
  return content.type === 'text' && content.text.trim() === ''
}

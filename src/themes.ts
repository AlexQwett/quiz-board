// Themes of the game screen (/display).
// Colours of each theme are CSS variables in src/index.css ([data-theme="..."]);
// decorations (snow, garland) are in src/display/ThemeDecor.tsx.

import type { ThemeId } from './types'

export interface ThemeInfo {
  id: ThemeId
  label: string
}

/** In the order shown to the host; the first one is the default. */
export const THEMES: ThemeInfo[] = [
  { id: 'classic', label: 'Класична' },
  { id: 'new-year', label: '🎄 Новорічна' },
]

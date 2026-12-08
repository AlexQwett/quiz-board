import type { SpecialType } from '../types'

/** Markers of special questions, visible only to the host. */
export const SPECIAL_MARKS: Record<SpecialType, string> = {
  normal: '',
  auction: '🔨',
  transfer: '🔁',
}

export const SPECIAL_NAMES: Record<Exclude<SpecialType, 'normal'>, string> = {
  auction: 'Аукціон',
  transfer: 'Передача',
}

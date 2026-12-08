// Factories for new game entities: default values live in one place.

import type { Game } from './types'

export function createGame(): Game {
  return {
    id: crypto.randomUUID(),
    title: 'Нова гра',
    rounds: [],
  }
}

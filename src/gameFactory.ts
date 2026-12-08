// Factories for new game entities: default values live in one place.

import type { Category, Game, Round } from './types'

export function createGame(): Game {
  return {
    id: crypto.randomUUID(),
    title: 'Нова гра',
    rounds: [],
  }
}

/** @param number Round number shown in the default title, starting from 1. */
export function createRound(number: number): Round {
  return {
    id: crypto.randomUUID(),
    title: `Раунд ${number}`,
    multiplier: 1,
    categories: [],
  }
}

export function createCategory(): Category {
  return {
    id: crypto.randomUUID(),
    title: 'Нова категорія',
    questions: [],
  }
}

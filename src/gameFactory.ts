// Factories for new game entities: default values live in one place.

import type { Category, FinalQuestion, Game, Question, Round } from './types'

/** Step between default question points in a category: 100, 200, 300... */
export const POINTS_STEP = 100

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

export function createQuestion(points: number): Question {
  return {
    id: crypto.randomUUID(),
    points,
    question: { type: 'text', text: '' },
    answer: { type: 'text', text: '' },
    specialType: 'normal',
  }
}

export function createFinalQuestion(): FinalQuestion {
  return {
    id: crypto.randomUUID(),
    topic: '',
    question: { type: 'text', text: '' },
    answer: { type: 'text', text: '' },
  }
}

/** Default points for a new question: last question's points + step (or the step itself). */
export function nextQuestionPoints(questions: readonly Question[]): number {
  const last = questions.at(-1)
  return last ? last.points + POINTS_STEP : POINTS_STEP
}

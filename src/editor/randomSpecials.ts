import type { Round, SpecialType } from '../types'

/** How many questions of the round have the given type. */
export function countQuestions(round: Round, type: SpecialType): number {
  return round.categories
    .flatMap((category) => category.questions)
    .filter((question) => question.specialType === type).length
}

/**
 * Assigns types to all questions of the round anew: each one becomes special
 * with the given chance, auction or transfer equally likely; the rest become normal.
 * @param chancePercent 0-100
 * @param random Returns a number from 0 (inclusive) to 1 (exclusive); replaceable for checks.
 */
export function randomizeSpecials(
  round: Round,
  chancePercent: number,
  random: () => number = Math.random,
): Round {
  function pickType(): SpecialType {
    if (random() * 100 >= chancePercent) return 'normal'
    return random() < 0.5 ? 'auction' : 'transfer'
  }
  return {
    ...round,
    categories: round.categories.map((category) => ({
      ...category,
      questions: category.questions.map((question) => ({ ...question, specialType: pickType() })),
    })),
  }
}

// Runtime check of game data from outside (an imported file).
// TypeScript types exist only at compile time, so data read from a file
// must be checked by hand before we trust it.

import type {
  Category,
  Content,
  FinalQuestion,
  Game,
  Question,
  Round,
  SpecialType,
} from '../types'

const SPECIAL_TYPES: readonly SpecialType[] = ['normal', 'auction', 'transfer']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || isString(value)
}

function isArrayOf<T>(value: unknown, check: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(check)
}

export function isContent(value: unknown): value is Content {
  if (!isRecord(value)) return false
  if (value.type === 'text') return isString(value.text)
  if (value.type === 'image' || value.type === 'audio') {
    return isString(value.mediaId) && isOptionalString(value.text)
  }
  if (value.type === 'frame') return isOptionalString(value.text)
  return false
}

export function isQuestion(value: unknown): value is Question {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isFiniteNumber(value.points) &&
    SPECIAL_TYPES.includes(value.specialType as SpecialType) &&
    isContent(value.question) &&
    isContent(value.answer) &&
    value.answer.type !== 'frame' // the frame is added during the game: questions only
  )
}

export function isCategory(value: unknown): value is Category {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isArrayOf(value.questions, isQuestion)
  )
}

export function isRound(value: unknown): value is Round {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isFiniteNumber(value.multiplier) &&
    isArrayOf(value.categories, isCategory)
  )
}

export function isFinalQuestion(value: unknown): value is FinalQuestion {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.topic) &&
    isContent(value.question) &&
    isContent(value.answer) &&
    value.question.type !== 'frame' && // no movie frames in the final
    value.answer.type !== 'frame'
  )
}

export function isGame(value: unknown): value is Game {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isArrayOf(value.rounds, isRound) &&
    (value.finalQuestions === undefined || isArrayOf(value.finalQuestions, isFinalQuestion))
  )
}

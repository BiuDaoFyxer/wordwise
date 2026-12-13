import type { Word } from '../types'
import { addDays, toDateKey } from './date'

/**
 * Simple spaced repetition (Leitner system).
 * Each word sits in a "box" 0..5. Remembering it moves it up one box and
 * pushes the next review further away; forgetting sends it back to box 0.
 */
export const BOX_INTERVALS = [0, 1, 3, 7, 14, 30] // days until next review, per box
export const MAX_BOX = BOX_INTERVALS.length - 1

export function review(word: Word, remembered: boolean): Word {
  const box = remembered ? Math.min(word.box + 1, MAX_BOX) : 0
  return { ...word, box, dueDate: addDays(toDateKey(), BOX_INTERVALS[box]) }
}

export const isDue = (word: Word) => word.dueDate <= toDateKey()
export const isMastered = (word: Word) => word.box >= 4

export const BOX_LABELS = ['Mới', 'Đang học', 'Quen', 'Khá', 'Vững', 'Thuộc lòng']

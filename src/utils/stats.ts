import type { ActivityLog, Deck } from '../types'
import { addDays, toDateKey } from './date'
import { isDue, isMastered } from './srs'

/** Consecutive days with at least one review, counting back from today (or yesterday). */
export function getStreak(activity: ActivityLog): number {
  let day = toDateKey()
  if (!activity[day]) day = addDays(day, -1) // today not studied yet: the streak is still alive
  let streak = 0
  while (activity[day]) {
    streak++
    day = addDays(day, -1)
  }
  return streak
}

export function deckStats(deck: Deck) {
  const total = deck.words.length
  const mastered = deck.words.filter(isMastered).length
  const due = deck.words.filter(isDue).length
  return { total, mastered, due, progress: total ? Math.round((mastered / total) * 100) : 0 }
}

/** Level grows every 500 XP */
export function getLevel(xp: number) {
  const level = Math.floor(xp / 500) + 1
  return { level, current: xp % 500, needed: 500 }
}

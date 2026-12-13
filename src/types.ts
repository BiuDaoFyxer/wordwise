export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'adverb' | 'phrase' | 'other'

export interface Word {
  id: string
  term: string
  meaning: string // Vietnamese meaning
  phonetic?: string
  example?: string
  partOfSpeech: PartOfSpeech
  /** Leitner box 0..5 — higher means better remembered */
  box: number
  /** ISO date (yyyy-mm-dd) when the word should be reviewed next */
  dueDate: string
  createdAt: string
}

export interface Deck {
  id: string
  name: string
  description: string
  emoji: string
  color: DeckColor
  words: Word[]
  createdAt: string
}

export type DeckColor = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'fuchsia'

/** Number of reviews per day, keyed by yyyy-mm-dd */
export type ActivityLog = Record<string, number>

export interface QuizResult {
  deckId: string
  score: number
  total: number
  date: string
}

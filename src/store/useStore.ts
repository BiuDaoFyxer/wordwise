import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ActivityLog, Deck, DeckColor, PartOfSpeech, QuizResult, Word } from '../types'
import { createSeedActivity, createSeedDecks } from '../data/seed'
import { toDateKey } from '../utils/date'
import { review } from '../utils/srs'

export interface NewWord {
  term: string
  meaning: string
  phonetic?: string
  example?: string
  partOfSpeech: PartOfSpeech
}

interface State {
  decks: Deck[]
  activity: ActivityLog
  quizResults: QuizResult[]
  xp: number
  dailyGoal: number
  userName: string

  setProfile: (name: string, dailyGoal: number) => void
  addDeck: (deck: { name: string; description: string; emoji: string; color: DeckColor }) => string
  deleteDeck: (deckId: string) => void
  addWord: (deckId: string, word: NewWord) => void
  updateWord: (deckId: string, wordId: string, changes: Partial<NewWord>) => void
  deleteWord: (deckId: string, wordId: string) => void
  reviewWord: (deckId: string, wordId: string, remembered: boolean) => void
  saveQuizResult: (result: Omit<QuizResult, 'date'>) => void
  setDailyGoal: (goal: number) => void
  resetProgress: () => void
  loadDemoData: () => void
}

const newId = () => crypto.randomUUID()

// Helper: change one deck without touching the others (immutable update).
const mapDeck = (decks: Deck[], deckId: string, fn: (deck: Deck) => Deck) =>
  decks.map((deck) => (deck.id === deckId ? fn(deck) : deck))

/**
 * Global app state with Zustand.
 * The `persist` middleware saves everything to localStorage automatically.
 */
export const useStore = create<State>()(
  persist(
    (set) => ({
      decks: createSeedDecks(),
      activity: createSeedActivity(),
      quizResults: [],
      xp: 1240,
      dailyGoal: 20,
      userName: '',

      setProfile: (userName, dailyGoal) => set({ userName, dailyGoal }),

      addDeck: ({ name, description, emoji, color }) => {
        const id = newId()
        set((s) => ({
          decks: [...s.decks, { id, name, description, emoji, color, words: [], createdAt: toDateKey() }],
        }))
        return id
      },

      deleteDeck: (deckId) => set((s) => ({ decks: s.decks.filter((d) => d.id !== deckId) })),

      addWord: (deckId, word) =>
        set((s) => ({
          decks: mapDeck(s.decks, deckId, (deck) => ({
            ...deck,
            words: [
              { ...word, id: newId(), box: 0, dueDate: toDateKey(), createdAt: toDateKey() },
              ...deck.words,
            ],
          })),
        })),

      updateWord: (deckId, wordId, changes) =>
        set((s) => ({
          decks: mapDeck(s.decks, deckId, (deck) => ({
            ...deck,
            words: deck.words.map((w) => (w.id === wordId ? { ...w, ...changes } : w)),
          })),
        })),

      deleteWord: (deckId, wordId) =>
        set((s) => ({
          decks: mapDeck(s.decks, deckId, (deck) => ({
            ...deck,
            words: deck.words.filter((w) => w.id !== wordId),
          })),
        })),

      reviewWord: (deckId, wordId, remembered) =>
        set((s) => {
          const today = toDateKey()
          return {
            decks: mapDeck(s.decks, deckId, (deck) => ({
              ...deck,
              words: deck.words.map((w: Word) => (w.id === wordId ? review(w, remembered) : w)),
            })),
            activity: { ...s.activity, [today]: (s.activity[today] ?? 0) + 1 },
            xp: s.xp + (remembered ? 10 : 4),
          }
        }),

      saveQuizResult: (result) =>
        set((s) => ({
          quizResults: [{ ...result, date: toDateKey() }, ...s.quizResults].slice(0, 50),
          xp: s.xp + result.score * 15,
        })),

      setDailyGoal: (dailyGoal) => set({ dailyGoal }),

      resetProgress: () =>
        set((s) => ({
          activity: {},
          quizResults: [],
          xp: 0,
          decks: s.decks.map((d) => ({
            ...d,
            words: d.words.map((w) => ({ ...w, box: 0, dueDate: toDateKey() })),
          })),
        })),

      loadDemoData: () =>
        set({ decks: createSeedDecks(), activity: createSeedActivity(), quizResults: [], xp: 1240 }),
    }),
    { name: 'wordwise-storage' },
  ),
)

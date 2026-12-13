import type { PartOfSpeech } from '../types'

// Free Dictionary API: https://dictionaryapi.dev
interface ApiEntry {
  phonetic?: string
  phonetics?: { text?: string }[]
  meanings: {
    partOfSpeech: string
    definitions: { definition: string; example?: string }[]
  }[]
}

export interface DictionaryResult {
  phonetic?: string
  partOfSpeech: PartOfSpeech
  definition?: string
  example?: string
}

const KNOWN: PartOfSpeech[] = ['noun', 'verb', 'adjective', 'adverb']

export async function lookupWord(term: string, signal?: AbortSignal): Promise<DictionaryResult> {
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(term.trim())}`, { signal })
  if (res.status === 404) throw new Error(`Không tìm thấy "${term}" trong từ điển`)
  if (!res.ok) throw new Error(`Tra từ điển bị lỗi (${res.status})`)

  const [entry] = (await res.json()) as ApiEntry[]
  const phonetic = entry.phonetic ?? entry.phonetics?.find((p) => p.text)?.text
  const meaning = entry.meanings[0]
  const withExample = entry.meanings.flatMap((m) => m.definitions).find((d) => d.example)

  return {
    phonetic,
    partOfSpeech: KNOWN.includes(meaning?.partOfSpeech as PartOfSpeech)
      ? (meaning.partOfSpeech as PartOfSpeech)
      : 'other',
    definition: meaning?.definitions[0]?.definition,
    example: withExample?.example,
  }
}

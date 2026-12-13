import type { ActivityLog, Deck, PartOfSpeech, Word } from '../types'
import { addDays, toDateKey } from '../utils/date'

type SeedWord = [term: string, phonetic: string, pos: PartOfSpeech, meaning: string, example: string, box: number]

const today = toDateKey()
let counter = 0

function makeWords(list: SeedWord[]): Word[] {
  return list.map(([term, phonetic, partOfSpeech, meaning, example, box]) => ({
    id: `seed-${++counter}`,
    term,
    phonetic,
    partOfSpeech,
    meaning,
    example,
    box,
    // words in higher boxes are scheduled a little later, the rest are due today
    dueDate: box >= 2 ? addDays(today, box - 1) : today,
    createdAt: addDays(today, -10),
  }))
}

export function createSeedDecks(): Deck[] {
  counter = 0
  return [
    {
      id: 'it-english',
      name: 'IT English',
      description: 'Từ vựng lập trình viên gặp hằng ngày',
      emoji: '💻',
      color: 'indigo',
      createdAt: addDays(today, -10),
      words: makeWords([
        ['deploy', '/dɪˈplɔɪ/', 'verb', 'triển khai (đưa ứng dụng lên server)', 'We deploy the app to Vercel every Friday.', 3],
        ['debug', '/ˌdiːˈbʌɡ/', 'verb', 'gỡ lỗi', 'I spent two hours debugging the login page.', 4],
        ['repository', '/rɪˈpɒzɪtəri/', 'noun', 'kho chứa mã nguồn', 'Push your code to the team repository.', 2],
        ['framework', '/ˈfreɪmwɜːk/', 'noun', 'khung phát triển phần mềm', 'React is a popular front-end framework.', 5],
        ['requirement', '/rɪˈkwaɪəmənt/', 'noun', 'yêu cầu', 'Read the requirements before you start coding.', 1],
        ['deadline', '/ˈdedlaɪn/', 'noun', 'hạn chót', 'The deadline for this feature is next Monday.', 3],
        ['refactor', '/riːˈfæktə/', 'verb', 'tái cấu trúc mã nguồn', 'Let’s refactor this component to make it reusable.', 0],
        ['responsive', '/rɪˈspɒnsɪv/', 'adjective', 'tương thích nhiều kích thước màn hình', 'The website is fully responsive on mobile.', 1],
        ['feature', '/ˈfiːtʃə/', 'noun', 'tính năng', 'The new search feature is ready for testing.', 4],
        ['merge', '/mɜːdʒ/', 'verb', 'gộp (nhánh code)', 'Please merge your branch after the review.', 0],
      ]),
    },
    {
      id: 'daily-talk',
      name: 'Giao tiếp hằng ngày',
      description: 'Từ hay dùng khi nói chuyện thường ngày',
      emoji: '☕',
      color: 'amber',
      createdAt: addDays(today, -7),
      words: makeWords([
        ['appreciate', '/əˈpriːʃieɪt/', 'verb', 'trân trọng, biết ơn', 'I really appreciate your help.', 2],
        ['convenient', '/kənˈviːniənt/', 'adjective', 'tiện lợi', 'Is 7 p.m. convenient for you?', 1],
        ['recommend', '/ˌrekəˈmend/', 'verb', 'giới thiệu, đề xuất', 'Can you recommend a good café nearby?', 3],
        ['afford', '/əˈfɔːd/', 'verb', 'đủ khả năng (chi trả)', 'I can’t afford a new laptop right now.', 0],
        ['hang out', '/hæŋ aʊt/', 'phrase', 'đi chơi, tụ tập', 'Do you want to hang out this weekend?', 2],
        ['grateful', '/ˈɡreɪtfl/', 'adjective', 'biết ơn', 'I’m grateful for all your support.', 0],
        ['actually', '/ˈæktʃuəli/', 'adverb', 'thật ra', 'Actually, I’ve never been to Da Lat.', 4],
        ['complain', '/kəmˈpleɪn/', 'verb', 'phàn nàn', 'She complained about the slow service.', 1],
      ]),
    },
    {
      id: 'ielts',
      name: 'IELTS Essentials',
      description: 'Từ học thuật cho Writing và Speaking',
      emoji: '🎓',
      color: 'emerald',
      createdAt: addDays(today, -4),
      words: makeWords([
        ['significant', '/sɪɡˈnɪfɪkənt/', 'adjective', 'đáng kể, quan trọng', 'There was a significant increase in sales.', 1],
        ['consequence', '/ˈkɒnsɪkwəns/', 'noun', 'hậu quả', 'Pollution has serious consequences for health.', 0],
        ['approach', '/əˈprəʊtʃ/', 'noun', 'cách tiếp cận', 'We need a new approach to this problem.', 2],
        ['beneficial', '/ˌbenɪˈfɪʃl/', 'adjective', 'có lợi', 'Regular exercise is beneficial to everyone.', 0],
        ['contribute', '/kənˈtrɪbjuːt/', 'verb', 'đóng góp', 'Everyone can contribute to protecting the environment.', 1],
        ['enhance', '/ɪnˈhɑːns/', 'verb', 'nâng cao, cải thiện', 'Technology can enhance the learning experience.', 0],
        ['sustainable', '/səˈsteɪnəbl/', 'adjective', 'bền vững', 'Cities need more sustainable transport.', 0],
        ['decline', '/dɪˈklaɪn/', 'verb', 'suy giảm', 'The number of visitors declined last year.', 0],
      ]),
    },
  ]
}

/** A little sample activity so the dashboard is not empty on first visit */
export function createSeedActivity(): ActivityLog {
  const sample = [12, 0, 18, 25, 9, 21, 16]
  const log: ActivityLog = {}
  sample.forEach((count, i) => {
    if (count > 0) log[addDays(today, i - sample.length)] = count
  })
  return log
}

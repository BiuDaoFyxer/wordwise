// All dates are stored as local "yyyy-mm-dd" strings, so comparing them as text works.
export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

/** Last `count` days ending today, oldest first */
export function lastDays(count: number): string[] {
  const today = toDateKey()
  return Array.from({ length: count }, (_, i) => addDays(today, i - (count - 1)))
}

export function weekdayShort(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('vi-VN', { weekday: 'short' })
}

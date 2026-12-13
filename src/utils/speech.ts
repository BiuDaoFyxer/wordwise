// Uses the browser's built-in Web Speech API — no API key needed.
export function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.9
  window.speechSynthesis.speak(utterance)
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

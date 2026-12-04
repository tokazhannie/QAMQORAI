import { Language } from '../types';

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  language: Language,
  onEnd?: () => void
): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const targetLang = language === 'kk' ? 'kk' : 'ru';
  const matchingVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith(targetLang)) ||
    (language === 'kk'
      ? voices.find((v) => v.lang.toLowerCase().startsWith('ru'))
      : undefined);

  if (matchingVoice) {
    utterance.voice = matchingVoice;
    utterance.lang = matchingVoice.lang;
  } else {
    utterance.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
  }

  utterance.rate = 0.92;
  utterance.pitch = 1;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return true;
}

// Read-aloud through the browser. Only voices the browser reports as on-device are used,
// so the promise that nothing is sent anywhere also holds for speech.
const synth = window.speechSynthesis;
const ALIASES = { id: ['id', 'in'] }; // Android still reports Indonesian as "in"

export function localVoice(lang) {
  const codes = ALIASES[lang] ?? [lang];
  return synth?.getVoices().find((v) => v.localService && codes.includes(v.lang.toLowerCase().split(/[-_]/)[0]));
}

/** Voices load late in some browsers. */
export function onVoicesChanged(callback) {
  synth?.addEventListener?.('voiceschanged', callback);
}

export const isSpeaking = () => Boolean(synth?.speaking);
export const stopSpeaking = () => synth?.cancel();

export function speak(text, lang) {
  const voice = localVoice(lang);
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  synth.cancel();
  synth.speak(utterance);
}

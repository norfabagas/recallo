// Read-aloud through the browser's own voices, with the words being spoken highlighted on the page.
const synth = globalThis.speechSynthesis;
const ALIASES = { id: ['id', 'in'] }; // Android still reports Indonesian as "in"
const SENTENCE_FALLBACK_MS = 300;

export const canSpeak = Boolean(synth);
synth?.getVoices(); // starts loading the list, which some browsers do lazily

/** Voice for a language, on-device first. `localService: false` means the browser sends the text to its provider. */
export function findVoice(lang) {
  const codes = ALIASES[lang] ?? [lang];
  const voices = synth.getVoices().filter((v) => codes.includes(v.lang.toLowerCase().split(/[-_]/)[0]));
  return voices.find((v) => v.localService) ?? voices[0];
}

/** [start, end] of each sentence. A full stop inside a number ("Rp 32.500") does not end one. */
export function sentences(text) {
  return [...text.matchAll(/\S.*?(?:[.!?…]+[”"')]*(?=\s|$)|$)/gs)].map((m) => [m.index, m.index + m[0].trimEnd().length]);
}

/** [start, end] of the word a boundary event points at; not every browser reports its length. */
export function wordAt(text, index, length) {
  const start = index + /^\s*/.exec(text.slice(index))[0].length;
  return [start, length ? Math.max(start, index + length) : start + /^\S*/.exec(text.slice(start))[0].length];
}

/** Text of an element plus a way to turn text offsets into a DOM range. */
function readable(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let text = '';
  while (walker.nextNode()) {
    nodes.push({ node: walker.currentNode, from: text.length });
    text += walker.currentNode.data;
  }
  const rangeOf = (start, end) => {
    const range = new Range();
    const first = nodes.findLast((n) => n.from <= start);
    const last = nodes.findLast((n) => n.from < end);
    range.setStart(first.node, start - first.from);
    range.setEnd(last.node, end - last.from);
    return range;
  };
  return { text, rangeOf };
}

// The Custom Highlight API paints ranges without touching the DOM. Without it, speech still works.
const highlights = globalThis.Highlight && globalThis.CSS?.highlights;
const mark = (range) => highlights?.set('spoken', new Highlight(range));

let session = null; // { utterances, timer, onStop }; holding the utterances stops them being garbage-collected

export const isSpeaking = () => session !== null;

export function stopSpeaking(failed = false) {
  if (!session) return;
  const { timer, onStop } = session;
  session = null;
  clearTimeout(timer);
  highlights?.delete('spoken');
  synth.cancel();
  onStop(failed);
}

/**
 * Read elements in order. Each word is highlighted as it is spoken; voices that do not report words
 * (mostly online ones) get the current sentence highlighted instead. onStop(failed) runs once.
 */
export function speak(elements, voice, onStop) {
  stopSpeaking();
  const own = { utterances: [], timer: 0, onStop };
  session = own;
  for (const el of elements) {
    const { text, rangeOf } = readable(el);
    for (const [start, end] of sentences(text)) {
      const sentence = text.slice(start, end);
      const u = new SpeechSynthesisUtterance(sentence);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.9;
      const on = (type, fn) => u.addEventListener(type, (e) => { if (session === own) fn(e); });
      on('start', () => {
        const box = el.getBoundingClientRect();
        if (box.top < 0 || box.bottom > window.innerHeight) el.scrollIntoView({ block: 'center' });
        own.timer = setTimeout(() => mark(rangeOf(start, end)), SENTENCE_FALLBACK_MS);
      });
      on('boundary', (e) => {
        if (e.name === 'sentence') return;
        const [a, b] = wordAt(sentence, e.charIndex, e.charLength);
        if (a === b) return;
        clearTimeout(own.timer);
        mark(rangeOf(start + a, start + b));
      });
      on('end', () => {
        clearTimeout(own.timer);
        if (u === own.utterances.at(-1)) stopSpeaking();
      });
      on('error', () => stopSpeaking(true));
      own.utterances.push(u);
    }
  }
  own.utterances.forEach((u) => synth.speak(u));
}

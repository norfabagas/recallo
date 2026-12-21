import id from './id.js';
import en from './en.js';

export const LOCALES = { id, en };
export const DEFAULT_LANG = 'id';

/** Locale for a BCP 47 tag such as "en", "en-GB" or "id"; falls back to Indonesian. */
export function getLocale(tag) {
  const base = String(tag ?? '').toLowerCase().split('-')[0];
  return LOCALES[base] ?? LOCALES[DEFAULT_LANG];
}

/** Fill a questionnaire item's subject tokens for "self" or "other" (carer) mode. */
export function personalize(text, locale, mode) {
  let out = text;
  for (const [token, value] of Object.entries(locale.subjects[mode])) out = out.replaceAll(token, value);
  return out;
}

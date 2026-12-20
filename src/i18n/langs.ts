// Языки сайта. Русский — основной, открывается по адресу без префикса (/uslugi).
// Остальные — с префиксом языка (/tg/uslugi, /uz/uslugi ...).
// Чтобы добавить язык: допишите его сюда, создайте src/i18n/ui/<код>.ts и src/i18n/content/<код>.ts.
export const LANGS = {
  ru: { name: 'Русский', short: 'RU', locale: 'ru-RU' },
  en: { name: 'English', short: 'EN', locale: 'en-GB' },
  tg: { name: 'Тоҷикӣ', short: 'TJ', locale: 'tg-TJ' },
  uz: { name: 'Oʻzbekcha', short: 'UZ', locale: 'uz-UZ' },
  ky: { name: 'Кыргызча', short: 'KG', locale: 'ky-KG' },
  hi: { name: 'हिन्दी', short: 'HI', locale: 'hi-IN' },
  zh: { name: '中文', short: 'ZH', locale: 'zh-CN' },
} as const;

export type Lang = keyof typeof LANGS;
export const DEFAULT_LANG: Lang = 'ru';
export const LANG_CODES = Object.keys(LANGS) as Lang[];
export const OTHER_LANGS = LANG_CODES.filter((l) => l !== DEFAULT_LANG);
export const isLang = (s: string | undefined): s is Lang => !!s && s in LANGS;

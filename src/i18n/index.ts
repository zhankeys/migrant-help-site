import type { Lang } from './langs';
import ru from './ui/ru';
import en from './ui/en';
import tg from './ui/tg';
import uz from './ui/uz';
import ky from './ui/ky';
import hi from './ui/hi';

export type UI = typeof ru;
const dicts: Record<Lang, UI> = { ru, en, tg, uz, ky, hi };

// Тексты интерфейса на нужном языке.
export const t = (lang: Lang): UI => dicts[lang] ?? ru;
export { LANGS, LANG_CODES, OTHER_LANGS, DEFAULT_LANG, isLang, type Lang } from './langs';

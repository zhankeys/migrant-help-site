import { DEFAULT_LANG, isLang, type Lang } from '../i18n/langs';

// Добавляет к внутренней ссылке префикс сайта (base), чтобы ссылки работали
// и в корне домена, и в подпапке (например, на GitHub Pages).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (p: string) => (p.startsWith('/') ? base + p : p) || '/';
export const stripBase = (p: string) => (base && p.startsWith(base) ? p.slice(base.length) : p) || '/';

// Ссылка на страницу сайта на нужном языке: lurl('tg', '/uslugi') -> /tg/uslugi
export const lurl = (lang: Lang, p: string) => url(lang === DEFAULT_LANG ? p : `/${lang}${p === '/' ? '/' : p}`);

// Путь текущей страницы без base и без префикса языка: /tg/uslugi/patent -> /uslugi/patent
export function pagePath(pathname: string) {
  const p = stripBase(pathname);
  const seg = p.split('/')[1];
  return isLang(seg) && seg !== DEFAULT_LANG ? p.slice(seg.length + 1) || '/' : p;
}

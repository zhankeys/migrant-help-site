// Добавляет к внутренней ссылке префикс сайта (base), чтобы ссылки работали
// и в корне домена, и в подпапке (например, на GitHub Pages).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (p: string) => (p.startsWith('/') ? base + p : p) || '/';
export const stripBase = (p: string) => (base && p.startsWith(base) ? p.slice(base.length) : p) || '/';

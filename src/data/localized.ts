// Каталог услуг на нужном языке: берёт русские данные из services.ts и подставляет перевод.
import { categories as ruCategories, type Category, type Service } from './services';
import type { Lang } from '../i18n/langs';
import type { Content } from '../i18n/content/types';
import en from '../i18n/content/en';
import tg from '../i18n/content/tg';
import uz from '../i18n/content/uz';
import ky from '../i18n/content/ky';
import hi from '../i18n/content/hi';
import zh from '../i18n/content/zh';

const content: Partial<Record<Lang, Content>> = { en, tg, uz, ky, hi, zh };

export function getCategories(lang: Lang): Category[] {
  const c = content[lang];
  if (!c) return ruCategories;
  return ruCategories.map((cat) => ({
    ...cat,
    title: c.cats[cat.slug]?.[0] ?? cat.title,
    intro: c.cats[cat.slug]?.[1] ?? cat.intro,
    services: cat.services.map((s) => ({
      ...s,
      title: c.services[s.slug]?.[0] ?? s.title,
      includes: c.services[s.slug]?.[1] ?? s.includes,
      blanks: (s.blanks ?? []).map((b) => ({ ...b, title: c.blanks[b.file.split('/').pop()!] ?? b.title })),
    })),
  }));
}

export type LService = Service & { category: Category };
export const getAllServices = (lang: Lang): LService[] =>
  getCategories(lang).flatMap((c) => c.services.map((s) => ({ ...s, category: c })));

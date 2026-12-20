// Перевод каталога услуг. Ключи — slug из src/data/services.ts и имя файла бланка из public/blanki/.
// Если перевода нет, на сайте показывается русский текст.
export interface Content {
  cats: Record<string, [title: string, intro: string]>;
  services: Record<string, [title: string, includes: string]>;
  blanks: Record<string, string>;
}

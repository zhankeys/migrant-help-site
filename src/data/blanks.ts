// Бланки, привязанные к услугам (ключ — slug услуги из services.ts).
// Файлы лежат в public/blanki/. Источник — страница формы на base.garant.ru.
// checked — дата последней проверки, что форма действует. Обновлять при каждой проверке.
import type { Blank } from './services';

const G = 'https://base.garant.ru';
const CHECKED = '2026-12-14';

const b = (title: string, file: string, source: string): Blank => ({
  title,
  file: `/blanki/${file}`,
  source: source.includes('#') ? `${G}/${source}` : `${G}/${source}/`,
  checked: CHECKED,
});

export const blanksBySlug: Record<string, Blank[]> = {
  'uvedomlenie-o-pribytii': [
    b('Уведомление о прибытии иностранного гражданина в место пребывания (Excel)', 'uvedomlenie-o-pribytii.xlsx', '400320616/172a6d689833ce3e42dc0a8a7b3cddf9'),
  ],
  'prodlenie-registracii': [
    b('Уведомление о прибытии иностранного гражданина в место пребывания (Excel)', 'uvedomlenie-o-pribytii.xlsx', '400320616/172a6d689833ce3e42dc0a8a7b3cddf9'),
  ],
  'registraciya-po-mestu-zhitelstva': [
    b('Заявление о регистрации по месту жительства (Word)', 'zayavlenie-registraciya-po-mestu-zhitelstva.docx', '400320616/f7ee959fd36b5699076b35abf4f52c5c'),
    b('Заявление о снятии с регистрации по месту жительства (Word)', 'zayavlenie-snyatie-s-registracii-po-mestu-zhitelstva.docx', '400320616/3e22e51c74db8e0b182fad67b502e640'),
  ],
  'snyatie-s-ucheta': [
    b('Заявление о снятии с учёта по месту пребывания (Word)', 'zayavlenie-snyatie-s-ucheta-po-mestu-prebyvaniya.docx', '400320616/b89690251be5277812a78962f6302560'),
    b('Заявление о снятии с регистрации по месту жительства (Word)', 'zayavlenie-snyatie-s-registracii-po-mestu-zhitelstva.docx', '400320616/3e22e51c74db8e0b182fad67b502e640'),
  ],
  patent: [
    b('Заявление об оформлении патента (Excel)', 'zayavlenie-patent.xlsx', '71758608/53f89421bbdaf741eb2d1ecc4ddb4c33'),
  ],
  'pereoformlenie-patenta': [
    b('Заявление о переоформлении патента (Excel)', 'zayavlenie-patent-pereoformlenie.xls', '71758608/f7ee959fd36b5699076b35abf4f52c5c'),
  ],
  'dublikat-patenta': [
    b('Заявление о выдаче дубликата патента (Excel)', 'zayavlenie-patent-dublikat.xls', '71758608/3e22e51c74db8e0b182fad67b502e640'),
    b('Заявление о внесении изменений в сведения патента (Excel)', 'zayavlenie-patent-izmeneniya.xls', '71758608/172a6d689833ce3e42dc0a8a7b3cddf9'),
  ],
  'rvp-zayavlenie': [
    b('Заявление о выдаче РВП (Word)', 'zayavlenie-rvp.docx', '74344238/10ed0f917186039eb157d3ba4f962ee5'),
    b('Заявление о выдаче РВП ребёнку до 18 лет (Word)', 'zayavlenie-rvp-nesovershennoletniy.docx', '74344238/f52b32b623103013c77c8c319c288f45'),
  ],
  'rvp-zamena': [
    b('Заявление о выдаче РВП в связи с заменой паспорта или сменой данных (RTF)', 'zayavlenie-rvp-zamena-dokumenta.rtf', '74344238/7af06a18e696b1f1f06e05ebdce27796'),
    b('Заявление о выдаче дубликата РВП (RTF)', 'zayavlenie-rvp-dublikat.rtf', '74344238/8599a70d26e5983585d90ff6adf82e89'),
  ],
  'rvp-uvedomlenie': [
    b('Уведомление о подтверждении проживания (Word)', 'uvedomlenie-o-podtverzhdenii-prozhivaniya.docx', '12151545'),
  ],
  'vnzh-zayavlenie': [
    b('Заявление о выдаче ВНЖ (Excel)', 'zayavlenie-vnzh.xlsx', '74344224/de40175ab12d04d68f792b5b742a18fc'),
    b('Заявление о выдаче ВНЖ ребёнку до 18 лет (Excel)', 'zayavlenie-vnzh-nesovershennoletniy.xlsx', '74344224/56ae36fc84d31bc2f9c0b07177fa16a9'),
  ],
  'vnzh-uvedomlenie': [
    b('Уведомление о подтверждении проживания (Word)', 'uvedomlenie-o-podtverzhdenii-prozhivaniya.docx', '12151545'),
  ],
  'vnzh-zamena': [
    b('Заявление о замене ВНЖ (Excel)', 'zayavlenie-vnzh-zamena.xls', '74344224/59024ce80075e0ec41e6a94e1d33ae69'),
  ],
  'vnzh-dublikat': [
    b('Заявление о выдаче дубликата ВНЖ (Excel)', 'zayavlenie-vnzh-dublikat.xls', '74344224/d8b01b57742d3a84cbe3048d71fc60a9'),
  ],
  'grazhdanstvo-zayavlenie': [
    b('Заявление о приёме в гражданство РФ (Word)', 'zayavlenie-grazhdanstvo.docx', '408052321/#block_11000'),
  ],
  'grazhdanstvo-rebenka': [
    b('Заявление о приёме в гражданство РФ ребёнка (Word)', 'zayavlenie-grazhdanstvo-rebenka.docx', '408052321/#block_13000'),
  ],
};

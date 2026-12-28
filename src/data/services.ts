// Каталог услуг. Чтобы добавить услугу — добавьте объект в нужную категорию.
// Чтобы прикрепить бланк — положите файл в public/blanki/ и добавьте запись в blanks.
//
// Пометки (marks):
//   'blank'     — есть официальный бланк, его можно скачать с сайта
//   'gosuslugi' — можно подать через Госуслуги
//   'visit'     — нужен личный визит в МВД, МФЦ или ММЦ

import { blanksBySlug } from './blanks';

export type Mark = 'blank' | 'gosuslugi' | 'visit';

export interface Blank {
  title: string;
  file: string; // путь от папки public, например '/blanki/uvedomlenie-o-pribytii.pdf'
  source: string; // откуда взят бланк (ссылка на сайт МВД, Госуслуги, КонсультантПлюс)
  checked: string; // дата последней проверки актуальности, ГГГГ-ММ-ДД
}

export interface Service {
  slug: string;
  title: string;
  marks: Mark[];
  includes: string;
  blanks?: Blank[];
}

export interface Category {
  slug: string;
  title: string;
  intro: string;
  services: Service[];
}

const rawCategories: Category[] = [
  {
    slug: 'registraciya',
    title: 'Въезд, пребывание и регистрация',
    intro: 'Постановка на миграционный учёт, продление срока пребывания, расчёт 90 дней.',
    services: [
      { slug: 'uvedomlenie-o-pribytii', title: 'Уведомление о прибытии (постановка на миграционный учёт)', marks: ['blank', 'visit'], includes: 'Заполнение бланка уведомления для принимающей стороны, инструкция по подаче в МФЦ, МВД или почтой.' },
      { slug: 'prodlenie-registracii', title: 'Продление регистрации', marks: ['blank', 'visit'], includes: 'Новое уведомление при продлении срока пребывания, смене патента или работы.' },
      { slug: 'registraciya-po-mestu-zhitelstva', title: 'Регистрация по месту жительства для владельцев РВП и ВНЖ', marks: ['blank', 'gosuslugi', 'visit'], includes: 'Заявление о регистрации, список документов, согласие собственника.' },
      { slug: 'snyatie-s-ucheta', title: 'Снятие с учёта при выезде или переезде', marks: ['blank'], includes: 'Отрывная часть, заявление.' },
      { slug: 'prodlenie-sroka-prebyvaniya', title: 'Продление срока временного пребывания', marks: ['blank', 'visit'], includes: 'Заявление в МВД. С ноября 2025 года нужно личное заявление, если вы ждёте решения по РВП или ВНЖ.' },
      { slug: 'raschet-90-dney', title: 'Расчёт срока пребывания (90 суток в году)', marks: [], includes: 'Консультация: сколько дней осталось, когда выехать, как избежать нарушения.' },
      { slug: 'migracionnaya-karta', title: 'Восстановление миграционной карты при утере', marks: ['blank', 'visit'], includes: 'Заявление и пошаговая инструкция.' },
      { slug: 'ruid-amina', title: 'Регистрация в приложениях RuID и «Амина»', marks: [], includes: 'Пошаговая помощь с цифровой регистрацией при въезде и геолокацией (Москва и область).' },
      { slug: 'proverka-zapreta', title: 'Проверка запрета на въезд и записи в реестре', marks: [], includes: 'Проверка на сайтах МВД и Госуслуг, разбор результата.' },
      { slug: 'priglashenie', title: 'Приглашение на въезд и виза (для визовых стран)', marks: ['blank', 'visit'], includes: 'Ходатайство принимающей стороны, анкета.' },
    ],
  },
  {
    slug: 'rabota',
    title: 'Работа и патент',
    intro: 'Патент, НДФЛ, уведомления работодателя, работа для граждан ЕАЭС и ВКС.',
    services: [
      { slug: 'patent', title: 'Оформление патента', marks: ['blank', 'gosuslugi', 'visit'], includes: 'Заявление, список документов, сроки. С декабря 2026 действует новый регламент МВД: решение за 10 рабочих дней.' },
      { slug: 'pereoformlenie-patenta', title: 'Переоформление патента (через год)', marks: ['blank', 'gosuslugi', 'visit'], includes: 'Заявление, проверка, что не было пропусков оплаты.' },
      { slug: 'dublikat-patenta', title: 'Дубликат патента и внесение изменений', marks: ['blank', 'visit'], includes: 'Заявление при смене паспорта, ФИО, утере.' },
      { slug: 'ndfl-po-patentu', title: 'Расчёт и оплата НДФЛ по патенту', marks: [], includes: 'Расчёт суммы по региону, реквизиты, напоминания о сроке оплаты каждый месяц.' },
      { slug: 'dohody-po-patentu', title: 'Подтверждение доходов по патенту', marks: [], includes: 'Помощь, чтобы патент не аннулировали за отсутствие официального дохода.' },
      { slug: 'uvedomlenie-o-prieme', title: 'Уведомление о заключении трудового договора', marks: ['blank'], includes: 'Бланк по новой форме МВД (действует с 1 сентября 2026). Для работодателя.' },
      { slug: 'uvedomlenie-ob-uvolnenii', title: 'Уведомление о расторжении трудового договора', marks: ['blank'], includes: 'Бланк по новой форме МВД (действует с 1 сентября 2026). Для работодателя.' },
      { slug: 'trudovoy-dogovor', title: 'Трудовой договор и договор ГПХ с иностранцем', marks: [], includes: 'Шаблон договора, проверка.' },
      { slug: 'eaes', title: 'Трудоустройство граждан ЕАЭС', marks: ['blank'], includes: 'Пакет для работника и работодателя: договор, уведомление, регистрация на срок договора.' },
      { slug: 'razreshenie-na-rabotu', title: 'Разрешение на работу (визовые страны)', marks: ['blank', 'visit'], includes: 'Пакет документов для работодателя и работника.' },
      { slug: 'vks', title: 'Высококвалифицированный специалист (ВКС)', marks: ['blank', 'visit'], includes: 'Ходатайство работодателя, пакет документов, продление, ежеквартальные уведомления о зарплате.' },
      { slug: 'rabota-studentov', title: 'Работа студентов-иностранцев', marks: [], includes: 'Консультация, нужен ли патент, пакет для работодателя.' },
      { slug: 'samozanyatost-ip', title: 'Самозанятость и ИП для иностранцев', marks: ['gosuslugi'], includes: 'Можно ли при вашем статусе, регистрация в налоговой.' },
    ],
  },
  {
    slug: 'rvp',
    title: 'РВП',
    intro: 'Разрешение на временное проживание на 3 года: по квоте и без квоты.',
    services: [
      { slug: 'rvp-osnovanie', title: 'Подбор основания для РВП', marks: [], includes: 'Консультация: квота или без квоты, какое основание подходит.' },
      { slug: 'rvp-zayavlenie', title: 'Заявление на РВП', marks: ['blank', 'visit'], includes: 'Заполнение заявления, список документов, проверка. С 1 февраля 2027 года действует новая форма заявления и нужен документ о знании русского языка.' },
      { slug: 'rvpo', title: 'РВП для обучения (РВПО)', marks: ['blank', 'visit'], includes: 'Заявление, пакет для студента.' },
      { slug: 'rvp-uvedomlenie', title: 'Ежегодное уведомление о подтверждении проживания с РВП', marks: ['blank', 'gosuslugi'], includes: 'Уведомление с данными о доходах, напоминание о сроке.' },
      { slug: 'rvp-zamena', title: 'Замена и дубликат РВП', marks: ['blank', 'visit'], includes: 'Заявление при смене паспорта, утере, порче.' },
      { slug: 'rvp-vyezd', title: 'Уведомление о выезде более чем на 6 месяцев', marks: ['blank'], includes: 'Бланк и консультация.' },
    ],
  },
  {
    slug: 'vnzh',
    title: 'ВНЖ',
    intro: 'Вид на жительство: получение, ежегодное уведомление, замена.',
    services: [
      { slug: 'vnzh-osnovanie', title: 'Подбор основания для ВНЖ', marks: [], includes: 'Консультация: после РВП или напрямую (носитель языка, ВКС, соотечественник и другие).' },
      { slug: 'vnzh-zayavlenie', title: 'Заявление на ВНЖ', marks: ['blank', 'visit'], includes: 'Заполнение, список документов, проверка.' },
      { slug: 'vnzh-uvedomlenie', title: 'Ежегодное уведомление о подтверждении проживания с ВНЖ', marks: ['blank', 'gosuslugi'], includes: 'Заполнение уведомления, данные о доходах, напоминание о сроке каждый год.' },
      { slug: 'vnzh-zamena', title: 'Замена ВНЖ', marks: ['blank', 'visit'], includes: 'Заявление при смене паспорта, ФИО, по истечении 10 лет, при достижении возраста.' },
      { slug: 'vnzh-dublikat', title: 'Дубликат ВНЖ при утере или порче', marks: ['blank', 'visit'], includes: 'Заявление.' },
      { slug: 'vnzh-annulirovanie', title: 'Помощь при угрозе аннулирования ВНЖ', marks: [], includes: 'Разбор причин (доходы, пропуск уведомления, долгий выезд) и что можно сделать.' },
    ],
  },
  {
    slug: 'grazhdanstvo',
    title: 'Гражданство РФ',
    intro: 'Приём в гражданство в общем и упрощённом порядке, документы после присяги.',
    services: [
      { slug: 'grazhdanstvo-osnovanie', title: 'Подбор основания (общий или упрощённый порядок)', marks: [], includes: 'Консультация: стаж на ВНЖ, брак, дети, соотечественник, носитель языка.' },
      { slug: 'grazhdanstvo-zayavlenie', title: 'Заявление о приёме в гражданство', marks: ['blank', 'visit'], includes: 'Заполнение заявления, автобиография, список документов.' },
      { slug: 'grazhdanstvo-rebenka', title: 'Гражданство для ребёнка', marks: ['blank', 'visit'], includes: 'Заявление и пакет документов.' },
      { slug: 'otkaz-ot-grazhdanstva', title: 'Выход из иностранного гражданства', marks: [], includes: 'Консультация, образцы заявлений в консульство своей страны.' },
      { slug: 'vtoroe-grazhdanstvo', title: 'Уведомление о втором гражданстве', marks: ['blank'], includes: 'Бланк и сроки подачи.' },
      { slug: 'pervyy-pasport', title: 'Первый российский паспорт после присяги', marks: ['blank', 'gosuslugi', 'visit'], includes: 'Заявление на паспорт.' },
    ],
  },
  {
    slug: 'dokumenty',
    title: 'Сопутствующие документы',
    intro: 'То, что нужно почти к каждому статусу: медкомиссия, экзамен, ИНН, переводы.',
    services: [
      { slug: 'medosvidetelstvovanie', title: 'Медосвидетельствование', marks: ['visit'], includes: 'Куда идти и в какие сроки. С 1 сентября 2026: в течение 30 дней после въезда, для патента — ежегодно.' },
      { slug: 'daktiloskopiya', title: 'Дактилоскопия и фотографирование', marks: ['visit'], includes: 'Инструкция и запись.' },
      { slug: 'ekzamen', title: 'Экзамен по русскому языку, истории и законодательству', marks: ['visit'], includes: 'Запись, подготовка, пробные тесты.' },
      { slug: 'inn', title: 'ИНН для иностранца', marks: ['blank', 'gosuslugi'], includes: 'Заявление.' },
      { slug: 'snils', title: 'СНИЛС', marks: ['visit'], includes: 'Инструкция.' },
      { slug: 'polis-dms', title: 'Полис ДМС для патента', marks: [], includes: 'Где оформить, проверка полиса.' },
      { slug: 'perevod', title: 'Перевод документов с нотариальным заверением', marks: [], includes: 'Перевод паспорта, свидетельств, дипломов через партнёра-переводчика.' },
      { slug: 'spravki', title: 'Справки о несудимости, о доходах, выписки', marks: [], includes: 'Список, где получить, требования к оформлению.' },
      { slug: 'gosuslugi-registraciya', title: 'Регистрация на Госуслугах для иностранца', marks: ['gosuslugi'], includes: 'Пошаговая помощь, подтверждение учётной записи.' },
      { slug: 'gosposhliny', title: 'Расчёт и оплата госпошлин', marks: [], includes: 'Актуальные суммы и реквизиты.' },
    ],
  },
  {
    slug: 'osobye-statusy',
    title: 'Особые статусы',
    intro: 'Соотечественники, носители языка, беженцы, временное убежище.',
    services: [
      { slug: 'sootechestvenniki', title: 'Госпрограмма переселения соотечественников', marks: ['blank', 'visit'], includes: 'Анкета участника, пакет документов, консультация по регионам.' },
      { slug: 'nositel-yazyka', title: 'Признание носителем русского языка', marks: ['blank', 'visit'], includes: 'Заявление, подготовка к собеседованию.' },
      { slug: 'vremennoe-ubezhishche', title: 'Временное убежище', marks: ['blank', 'visit'], includes: 'Заявление и консультация.' },
      { slug: 'status-bezhenca', title: 'Статус беженца', marks: ['blank', 'visit'], includes: 'Заявление и консультация.' },
      { slug: 'lbg', title: 'Лица без гражданства', marks: [], includes: 'Консультация по документам и легализации.' },
    ],
  },
  {
    slug: 'problemy',
    title: 'Проблемные ситуации',
    intro: 'Реестр контролируемых лиц, запреты въезда, штрафы, утеря документов.',
    services: [
      { slug: 'proverka-reestra', title: 'Проверка по реестру контролируемых лиц', marks: [], includes: 'Проверка на Госуслугах и сайте МВД, объяснение последствий.' },
      { slug: 'isklyuchenie-iz-reestra', title: 'Исключение из реестра контролируемых лиц', marks: ['blank'], includes: 'Заявление, разбор оснований.' },
      { slug: 'snyatie-zapreta', title: 'Проверка и снятие запрета на въезд', marks: ['blank'], includes: 'Заявление, жалоба. Суд — через партнёра-юриста.' },
      { slug: 'shtrafy', title: 'Штрафы за миграционные нарушения', marks: [], includes: 'Проверка, оплата, как не допустить повторения.' },
      { slug: 'uterya-dokumentov', title: 'Утеря паспорта, патента, миграционной карты', marks: ['blank', 'visit'], includes: 'Порядок действий, заявления.' },
      { slug: 'annulirovanie', title: 'Аннулирование патента, РВП или ВНЖ', marks: [], includes: 'Разбор ситуации, что можно сделать. Обжалование — через партнёра-юриста.' },
      { slug: 'zapros-mvd', title: 'Ответ на запрос или вызов в МВД', marks: [], includes: 'Подготовка документов и объяснений.' },
    ],
  },
];

export const categories: Category[] = rawCategories.map((c) => ({
  ...c,
  services: c.services.map((s) => ({ ...s, blanks: s.blanks ?? blanksBySlug[s.slug] ?? [] })),
}));

export const allServices = categories.flatMap((c) =>
  c.services.map((s) => ({ ...s, category: c })),
);

export const markLabels: Record<Mark, string> = {
  blank: 'Есть бланк',
  gosuslugi: 'Через Госуслуги',
  visit: 'Нужен личный визит',
};

// Дата в виде ДД.ММ.ГГГГ — понятно на любом языке.
export const fmtDate = (d: string) => d.split('-').reverse().join('.');

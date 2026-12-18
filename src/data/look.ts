// Иконки и цвета разделов (только для оформления).
export const catLook: Record<string, { icon: string; hue: string }> = {
  registraciya: { icon: '🏠', hue: '#e8f0ff' },
  rabota: { icon: '💼', hue: '#fff1e0' },
  rvp: { icon: '📄', hue: '#e9f8ef' },
  vnzh: { icon: '🪪', hue: '#f1ecff' },
  grazhdanstvo: { icon: '🇷🇺', hue: '#ffeef0' },
  dokumenty: { icon: '🗂️', hue: '#e6f7f8' },
  'osobye-statusy': { icon: '⭐', hue: '#fff8db' },
  problemy: { icon: '🛟', hue: '#ffece6' },
};
export const look = (slug: string) => catLook[slug] ?? { icon: '📌', hue: '#eef1f6' };

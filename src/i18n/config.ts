export const locales = ['en-MY', 'ms-MY'] as const;
export type Locale = (typeof locales)[number];
export function resolveLocale(value: unknown): Locale {
  return value === 'ms-MY' ? 'ms-MY' : 'en-MY';
}

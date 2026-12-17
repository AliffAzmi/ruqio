import { describe, expect, it } from 'vitest';
import { resolveLocale } from '../src/i18n/config';
describe('locale resolution', () => {
  it('supports Malay and falls back to English', () => {
    expect(resolveLocale('ms-MY')).toBe('ms-MY');
    expect(resolveLocale('invalid')).toBe('en-MY');
  });
});

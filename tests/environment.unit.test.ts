import { describe, expect, it } from 'vitest';
import { parseEnvironment } from '../src/server/config/environment';

describe('environment configuration', () => {
  it('defaults to local without external service credentials', () => {
    expect(parseEnvironment({})).toEqual({ RUQIO_ENV: 'local' });
  });
  it.each(['local', 'test', 'preview', 'staging', 'production'])('accepts %s', (value) => {
    expect(parseEnvironment({ RUQIO_ENV: value }).RUQIO_ENV).toBe(value);
  });
  it('rejects misspelled environments without disclosing input or secrets', () => {
    expect(() => parseEnvironment({ RUQIO_ENV: 'secret-value', DATABASE_URL: 'private' })).toThrow(
      /^Invalid environment configuration: RUQIO_ENV$/,
    );
  });
  it('ignores unrelated process variables and returns immutable configuration', () => {
    const config = parseEnvironment({ RUQIO_ENV: 'test', PRIVATE_TOKEN: 'hidden' });
    expect(config).toEqual({ RUQIO_ENV: 'test' });
    expect(Object.isFrozen(config)).toBe(true);
  });
});

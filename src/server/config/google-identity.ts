import { z } from 'zod';

const schema = z.object({
  BETTER_AUTH_URL: z.literal('https://ruqio.aliffazmi.com'),
  BETTER_AUTH_SECRET: z.string().min(32),
  GOOGLE_CLIENT_ID: z.string().regex(/^[a-zA-Z0-9-]+\.apps\.googleusercontent\.com$/),
  GOOGLE_CLIENT_SECRET: z.string().min(16),
  RUQIO_AUTH_DATABASE_URL: z.url().refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return (
      url.protocol === 'postgresql:' &&
      url.username === 'ruqio_auth' &&
      url.password.length > 0 &&
      /^[a-z0-9-]+-pooler\.c-\d+\.ap-southeast-1\.aws\.neon\.tech$/.test(url.hostname) &&
      (!url.port || url.port === '5432') &&
      url.pathname === '/neondb' &&
      url.searchParams.get('sslmode') === 'verify-full' &&
      [...url.searchParams.keys()].every((key) => key === 'sslmode') &&
      !url.hash
    );
  }),
});

/** Explicit Google-only gate. Invalid input never appears in errors or logs. */
export function parseGoogleIdentity(input: Record<string, string | undefined>) {
  if (input.RUQIO_ENV !== 'production' || input.RUQIO_GOOGLE_SIGN_IN_ENABLED !== 'true')
    return null;
  const parsed = schema.safeParse(input);
  return parsed.success ? Object.freeze(parsed.data) : null;
}

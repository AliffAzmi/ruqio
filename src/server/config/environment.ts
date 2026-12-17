import { z } from 'zod';

const environmentSchema = z.object({
  RUQIO_ENV: z.enum(['local', 'test', 'preview', 'staging', 'production']).default('local'),
});

/** Read only declared configuration; never include raw environment values in errors. */
export function parseEnvironment(input: Record<string, string | undefined>) {
  const result = environmentSchema.safeParse(input);
  if (!result.success) {
    throw new Error('Invalid environment configuration: RUQIO_ENV');
  }
  return Object.freeze(result.data);
}

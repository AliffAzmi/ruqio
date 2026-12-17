import { z } from 'zod';
const locale = z.enum(['en-MY', 'ms-MY']);
// Synthetic local catalogue, not published production avatars.
export const childInput = z
  .object({
    nickname: z.string().trim().min(1).max(80),
    ageBand: z.enum(['4-5', '6-9', '10-12']),
    avatarId: z.literal('starter-sprout'),
    locale,
    readingMode: z.enum(['icons', 'simple', 'full']),
  })
  .strict();

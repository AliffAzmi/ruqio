import { z } from 'zod';
const locale = z.enum(['en-MY', 'ms-MY']);
export const familyInput = z
  .object({
    name: z.string().trim().min(1).max(80),
    timezone: z.string().refine((v) => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: v });
        return true;
      } catch {
        return false;
      }
    }),
    locale,
  })
  .strict();

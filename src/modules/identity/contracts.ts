import { z } from 'zod';

export const googleSignInBody = z
  .object({
    provider: z.literal('google'),
    callbackURL: z.literal('https://ruqio.aliffazmi.com/auth/sign-in'),
  })
  .strict();

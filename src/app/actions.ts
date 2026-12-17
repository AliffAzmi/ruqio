'use server';
import { cookies } from 'next/headers';
import { resolveLocale } from '@/i18n/config';
import { revalidatePath } from 'next/cache';
export async function setLocale(form: FormData) {
  (await cookies()).set('ruqio_locale', resolveLocale(form.get('locale')), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  revalidatePath('/', 'layout');
}

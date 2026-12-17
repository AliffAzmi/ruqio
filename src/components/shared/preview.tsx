import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { setLocale } from '@/app/actions';
export async function Preview({ surface }: { surface?: 'parent' | 'kid' | 'tv' | 'admin' }) {
  const t = await getTranslations('common');
  return <main className={surface === 'tv' ? 'preview tv-safe' : 'preview'}>
    <p className="brand">ruqio</p><h1>{surface ? t(surface) : t('tagline')}</h1>
    <p>{t('preview')}</p><p>{t('notice')}</p>
    <nav aria-label={t('preview')} className="links">{surface ? <Link href="/">{t('home')}</Link> : (['parent','kid','tv','admin'] as const).map(s => <Link key={s} href={`/${s}`}>{t(s)}</Link>)}</nav>
    <form action={setLocale}><label htmlFor="locale">{t('language')}</label> <select id="locale" name="locale"><option value="en-MY">English</option><option value="ms-MY">Bahasa Melayu</option></select> <button type="submit">{t('language')}</button></form>
  </main>;
}

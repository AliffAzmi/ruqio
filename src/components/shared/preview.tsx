import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { setLocale } from '@/app/actions';
import { Button } from '@/components/foundation/button';
import { RemoteRegion } from '@/components/experience/remote-region';
import { PillNav } from '@/components/foundation/pill-nav';

export async function Preview({ surface }: { surface?: 'parent' | 'kid' | 'tv' | 'admin' }) {
  const t = await getTranslations('common');
  const locale = await getLocale();
  const content = (
    <>
      <p className="brand">ruqio</p>
      <h1>{surface ? t(surface) : t('tagline')}</h1>
      <p>{t('preview')}</p>
      <p>{t('notice')}</p>
      {surface === 'kid' ? (
        <PillNav label={t('preview')} items={[{ href: '/', label: t('home') }]} />
      ) : (
        <nav aria-label={t('preview')} className="links">
          {surface ? (
            <Link href="/">{t('home')}</Link>
          ) : (
            (['parent', 'kid', 'tv', 'admin'] as const).map((item) => (
              <Link key={item} href={`/${item}`}>
                {t(item)}
              </Link>
            ))
          )}
        </nav>
      )}
      {surface === 'parent' && <Link href="/auth/sign-in">{t('parentSignIn')}</Link>}
      <form key={locale} action={setLocale} className="locale-form">
        <label htmlFor="locale">{t('language')}</label>
        <select id="locale" name="locale" defaultValue={locale}>
          <option value="en-MY">English</option>
          <option value="ms-MY">Bahasa Melayu</option>
        </select>
        <Button type="submit">{t('language')}</Button>
      </form>
    </>
  );
  return (
    <main className={`preview surface-${surface ?? 'public'}${surface === 'tv' ? ' tv-safe' : ''}`}>
      {surface === 'tv' ? <RemoteRegion>{content}</RemoteRegion> : content}
    </main>
  );
}

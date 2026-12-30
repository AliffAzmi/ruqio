import Link from 'next/link';
import { headers } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { getIdentityRuntime } from '@/server/identity-runtime';
import { GoogleSignIn } from '@/components/shared/google-sign-in';

export const dynamic = 'force-dynamic';

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getTranslations('common');
  const runtime = getIdentityRuntime();
  const callbackFailed = Boolean((await searchParams).error);
  let session = null;
  let failed = false;
  if (runtime?.mode === 'google') {
    try {
      session = await runtime.identity.api.getSession({
        headers: await headers(),
        query: { disableCookieCache: true },
      });
    } catch {
      failed = true;
    }
  }
  return (
    <main className="preview surface-parent">
      <p className="brand">ruqio</p>
      <h1>{t('parentSignIn')}</h1>
      <p>{t('authPreviewNotice')}</p>
      {callbackFailed && <p role="alert">{t('authFailed')}</p>}
      {session?.user.emailVerified ? (
        <>
          <p role="status">{t('signedInAs', { email: session.user.email })}</p>
          <GoogleSignIn signedIn label={t('signOut')} errorLabel={t('authFailed')} />
        </>
      ) : runtime?.mode === 'google' && !failed ? (
        <GoogleSignIn label={t('continueGoogle')} errorLabel={t('authFailed')} />
      ) : (
        <p role="status">{t('authUnavailable')}</p>
      )}
      <nav className="links">
        <Link href="/">{t('home')}</Link>
      </nav>
    </main>
  );
}

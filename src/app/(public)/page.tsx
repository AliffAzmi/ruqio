import { getTranslations } from 'next-intl/server';
import { LandingPage } from '@/components/landing/landing-page';

export async function generateMetadata() {
  const t = await getTranslations('common');
  return { title: `Ruqio | ${t('tagline')}`, description: t('landingIntro') };
}

export default function Page() {
  return <LandingPage />;
}

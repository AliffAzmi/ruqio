import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/foundation/card';
import { Input } from '@/components/foundation/input';
import { Dialog } from '@/components/foundation/dialog';
import { parseEnvironment } from '@/server/config/environment';
export const dynamic = 'force-dynamic';
export default async function ComponentGallery() {
  const env = parseEnvironment(process.env);
  if (!['local', 'test'].includes(env.RUQIO_ENV)) notFound();
  const t = await getTranslations('common');
  return (
    <main className="preview">
      <h1>{t('componentsHeading')}</h1>
      <p>{t('notice')}</p>
      <Card id="demo" title={t('cardTitle')}>
        <Input id="nickname" label={t('nickname')} hint={t('demoDescription')} maxLength={80} />
        <Dialog
          trigger={t('openDialog')}
          title={t('dialogTitle')}
          description={t('dialogDescription')}
          cancel={t('cancel')}
          confirm={t('confirm')}
        />
      </Card>
      <p role="status">{t('sampleStatus')}</p>
    </main>
  );
}

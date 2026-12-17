import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/foundation/card';
import { Input } from '@/components/foundation/input';
import { Dialog } from '@/components/foundation/dialog';
import { Button } from '@/components/foundation/button';
import { PillNav } from '@/components/foundation/pill-nav';
import { MotionExample } from '@/components/experience/motion-example';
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
      <MotionExample label={t('reduceExampleMotion')}>
        <section className="gallery-child surface-kid" aria-labelledby="child-example-title">
          <h2 id="child-example-title">{t('childExample')}</h2>
          <p>{t('demoDescription')}</p>
          <PillNav
            label={t('exampleNavigation')}
            items={[
              { href: '#child-example', label: t('childExample'), current: 'location' },
              { href: '#parent-example', label: t('parentExample') },
            ]}
          />
          <Card id="child-example" title={t('playfulCard')} appearance="playful">
            <p>{t('visualOnly')}</p>
            <div className="gallery-actions">
              <Button>{t('primaryExample')}</Button>
              <Button tone="secondary">{t('secondaryExample')}</Button>
              <Button tone="positive">{t('positiveExample')}</Button>
              <Button tone="danger">{t('dangerExample')}</Button>
              <Button disabled>{t('disabledExample')}</Button>
              <Button busy>{t('busyExample')}</Button>
            </div>
          </Card>
        </section>
        <div className="surface-parent">
          <Card id="parent-example" title={t('parentExample')}>
            <p>{t('demoDescription')}</p>
            <Button>{t('parentPrimaryExample')}</Button>
          </Card>
        </div>
      </MotionExample>
      <p role="status">{t('sampleStatus')}</p>
    </main>
  );
}

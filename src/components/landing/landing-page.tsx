import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { setLocale } from '@/app/actions';
import { Button } from '@/components/foundation/button';
import { Wordmark } from '@/components/brand/wordmark';
import { AdventureIllustration } from './adventure-illustration';
import styles from './landing.module.css';

export async function LandingPage() {
  const t = await getTranslations('common');
  const locale = await getLocale();
  const otherLocale = locale === 'ms-MY' ? 'en-MY' : 'ms-MY';
  return (
    <div className={styles.landing}>
      <a href="#main" className={styles.skip}>
        {t('landingSkip')}
      </a>
      <header className={styles.header}>
        <Link href="/" className={styles.logo} aria-label={t('home')}>
          <Wordmark />
        </Link>
        <nav aria-label={t('landingNavigation')} className={styles.nav}>
          <a href="#how-it-works">{t('landingHow')}</a>
          <a href="#for-families">{t('landingFamilies')}</a>
          <a href="#questions">{t('landingQuestions')}</a>
        </nav>
        <div className={styles.headerActions}>
          <form action={setLocale}>
            <input type="hidden" name="locale" value={otherLocale} />
            <Button
              type="submit"
              tone="secondary"
              className={styles.locale}
              aria-label={t('landingSwitchLanguage')}
            >
              {locale === 'ms-MY' ? 'EN' : 'BM'}
            </Button>
          </form>
          <Link href="/auth/sign-in" className={styles.signIn}>
            {t('landingSignIn')}
          </Link>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="landing-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{t('landingEyebrow')}</p>
            <h1 id="landing-title">
              {t('landingTitleFirst')}
              <br />
              <span>{t('landingTitleSecond')}</span>
            </h1>
            <p className={styles.intro}>{t('landingIntro')}</p>
            <div className={styles.heroActions}>
              <Link href="/auth/sign-in" className={styles.primary}>
                {t('landingParentCta')}
              </Link>
              <a href="#how-it-works" className={styles.secondary}>
                {t('landingSeeHow')}
              </a>
            </div>
            <p className={styles.heroNote}>{t('landingHeroNote')}</p>
          </div>
          <figure className={styles.adventure}>
            <AdventureIllustration />
            <figcaption>
              <strong>{t('landingSceneCaption')}</strong>
              <span>{t('landingIllustrationNote')}</span>
            </figcaption>
          </figure>
        </section>
        <section id="how-it-works" className={styles.section} aria-labelledby="how-title">
          <div className={styles.sectionHeading}>
            <span className={styles.kicker}>{t('landingHowKicker')}</span>
            <h2 id="how-title">{t('landingHowTitle')}</h2>
            <p>{t('landingHowIntro')}</p>
          </div>
          <div className={styles.steps}>
            {[1, 2, 3].map((number) => (
              <article key={number} className={styles.step}>
                <span className={styles.stepNumber}>0{number}</span>
                <h3>{t(`landingStep${number}Title`)}</h3>
                <p>{t(`landingStep${number}Body`)}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="for-families" className={styles.familySection} aria-labelledby="family-title">
          <aside className={styles.familyNote} aria-labelledby="family-note-title">
            <p className={styles.noteLabel}>{t('landingNoteLabel')}</p>
            <h3 id="family-note-title">{t('landingNoteTitle')}</h3>
            <ul>
              {[1, 2, 3].map((number) => (
                <li key={number}>
                  <strong>{t(`landingNote${number}Title`)}</strong>
                  <p>{t(`landingNote${number}Body`)}</p>
                </li>
              ))}
            </ul>
            <p className={styles.noteClosing}>{t('landingNoteClosing')}</p>
          </aside>
          <div className={styles.familyCopy}>
            <span className={styles.kicker}>{t('landingFamilyKicker')}</span>
            <h2 id="family-title">{t('landingFamilyTitle')}</h2>
            <p>{t('landingFamilyBody')}</p>
            <ul>
              {['landingFamilyPoint1', 'landingFamilyPoint2', 'landingFamilyPoint3'].map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
            <a href="#questions" className={styles.textLink}>
              {t('landingMoreQuestions')} <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>
        <section
          id="questions"
          className={`${styles.section} ${styles.faqSection}`}
          aria-labelledby="questions-title"
        >
          <div className={styles.sectionHeading}>
            <span className={styles.kicker}>{t('landingFaqKicker')}</span>
            <h2 id="questions-title">{t('landingFaqTitle')}</h2>
          </div>
          <div className={styles.faqs}>
            {[1, 2, 3].map((index) => (
              <details key={index}>
                <summary>
                  {t(`landingFaq${index}Question`)}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{t(`landingFaq${index}Answer`)}</p>
              </details>
            ))}
          </div>
        </section>
        <section className={styles.finalCta} aria-labelledby="cta-title">
          <div>
            <h2 id="cta-title">{t('landingCtaTitle')}</h2>
            <p>{t('landingCtaBody')}</p>
          </div>
          <Link href="/auth/sign-in" className={styles.primary}>
            {t('landingParentCta')}
          </Link>
        </section>
      </main>
      <footer className={styles.footer}>
        <div>
          <Wordmark className={styles.footerBrand} />
          <span>{t('tagline')}</span>
        </div>
        <p>{t('landingPreviewNote')}</p>
        <a href="#main">{t('landingBackTop')} ↑</a>
      </footer>
    </div>
  );
}

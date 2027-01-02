import Link from 'next/link';
import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { setLocale } from '@/app/actions';
import { Button } from '@/components/foundation/button';
import { Wordmark } from '@/components/brand/wordmark';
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
      <div className={styles.headerBar}>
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
      </div>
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
          <figure className={styles.heroFigure}>
            <Image
              src="/illustrations/landing-v2/family-hero-v1.webp"
              width={1280}
              height={853}
              alt={t('landingHeroAlt')}
              className={styles.heroImage}
              priority
              unoptimized
            />
          </figure>
        </section>
        <section
          id="for-families"
          className={`${styles.section} ${styles.activitySection}`}
          aria-labelledby="activity-title"
        >
          <div className={styles.activityHeading}>
            <span className={styles.kicker}>{t('landingCardsKicker')}</span>
            <h2 id="activity-title">{t('landingCardsTitle')}</h2>
            <p>{t('landingCardsIntro')}</p>
          </div>
          <div className={styles.activityGrid}>
            {['reading', 'helping', 'growing'].map((kind, index) => (
              <details className={styles.activityCard} key={kind}>
                <summary className={styles.cardSummary}>
                  <Image
                    src={`/illustrations/landing-v2/${kind}-card-v1.webp`}
                    alt=""
                    width={600}
                    height={600}
                    className={styles.cardImage}
                    unoptimized
                  />
                  <h3>{t(`landingCard${index + 1}Title`)}</h3>
                  <p>{t(`landingCard${index + 1}Body`)}</p>
                  <span className={styles.cardToggle}>
                    {t('landingTryIdea')} <span aria-hidden="true">+</span>
                  </span>
                </summary>
                <div className={styles.cardIdea}>
                  <p>{t(`landingCard${index + 1}Idea`)}</p>
                </div>
              </details>
            ))}
          </div>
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

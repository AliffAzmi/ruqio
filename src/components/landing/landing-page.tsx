import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import {
  IconArrowRight,
  IconHeart,
  IconLeaf,
  IconShieldCheck,
  IconSparkles,
  IconSun,
} from '@tabler/icons-react';
import { setLocale } from '@/app/actions';
import { Button } from '@/components/foundation/button';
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
          <IconLeaf aria-hidden="true" size={26} />
          ruqio<span className={styles.logoDot}>.</span>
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
            <IconArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="landing-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>
              <IconSun size={18} aria-hidden="true" />
              {t('landingEyebrow')}
            </span>
            <h1 id="landing-title">
              {t('landingTitleFirst')}
              <br />
              <span>{t('landingTitleSecond')}</span>
              <svg viewBox="0 0 270 15" aria-hidden="true">
                <path
                  d="M4 9Q130-1 265 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </h1>
            <p className={styles.intro}>{t('landingIntro')}</p>
            <div className={styles.heroActions}>
              <Link href="/auth/sign-in" className={styles.primary}>
                {t('landingParentCta')}
                <IconArrowRight size={20} aria-hidden="true" />
              </Link>
              <a href="#how-it-works" className={styles.secondary}>
                {t('landingSeeHow')}
                <span aria-hidden="true">↘</span>
              </a>
            </div>
            <p className={styles.heroNote}>
              <IconHeart size={17} aria-hidden="true" />
              {t('landingHeroNote')}
            </p>
          </div>
          <figure className={styles.adventure}>
            <div className={styles.sceneHeader}>
              <span className={styles.sceneDot} />
              <span>{t('landingSceneTitle')}</span>
              <IconSparkles size={22} aria-hidden="true" />
            </div>
            <AdventureIllustration />
            <div className={styles.sceneCaption}>
              <span className={styles.leafBadge}>
                <IconLeaf size={24} aria-hidden="true" />
              </span>
              <div>
                <strong>{t('landingSceneCaption')}</strong>
                <span>{t('landingSceneDetail')}</span>
              </div>
            </div>
            <figcaption>{t('landingIllustrationNote')}</figcaption>
          </figure>
        </section>
        <div className={styles.values}>
          <span>
            <IconLeaf size={20} aria-hidden="true" />
            {t('landingValueReal')}
          </span>
          <span>
            <IconHeart size={20} aria-hidden="true" />
            {t('landingValueTogether')}
          </span>
          <span>
            <IconShieldCheck size={20} aria-hidden="true" />
            {t('landingValueParent')}
          </span>
        </div>
        <section id="how-it-works" className={styles.section} aria-labelledby="how-title">
          <div className={styles.sectionHeading}>
            <span className={styles.kicker}>{t('landingHowKicker')}</span>
            <h2 id="how-title">{t('landingHowTitle')}</h2>
            <p>{t('landingHowIntro')}</p>
          </div>
          <div className={styles.steps}>
            {[IconSun, IconLeaf, IconSparkles].map((Icon, index) => (
              <article key={index} className={styles.step}>
                <div className={styles.stepTop}>
                  <span className={styles.stepIcon}>
                    <Icon size={28} aria-hidden="true" />
                  </span>
                  <span className={styles.stepNumber}>0{index + 1}</span>
                </div>
                <h3>{t(`landingStep${index + 1}Title`)}</h3>
                <p>{t(`landingStep${index + 1}Body`)}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="for-families" className={styles.familySection} aria-labelledby="family-title">
          <div className={styles.familyVisual} aria-hidden="true">
            <div className={styles.sunflower}>
              <IconSun size={72} strokeWidth={1.6} />
            </div>
            <span className={styles.familyPill}>
              <IconHeart size={22} />
              {t('landingTogether')}
            </span>
            <div className={styles.deedCard}>
              <span>✦</span>
              <strong>{t('landingDeedRead')}</strong>
              <IconLeaf size={24} />
            </div>
            <div className={styles.deedCard}>
              <span>♡</span>
              <strong>{t('landingDeedHelp')}</strong>
              <IconHeart size={24} />
            </div>
            <div className={styles.deedCard}>
              <span>↗</span>
              <strong>{t('landingDeedMove')}</strong>
              <IconSun size={24} />
            </div>
          </div>
          <div className={styles.familyCopy}>
            <span className={styles.kicker}>{t('landingFamilyKicker')}</span>
            <h2 id="family-title">{t('landingFamilyTitle')}</h2>
            <p>{t('landingFamilyBody')}</p>
            <ul>
              {['landingFamilyPoint1', 'landingFamilyPoint2', 'landingFamilyPoint3'].map((key) => (
                <li key={key}>
                  <IconHeart size={18} aria-hidden="true" />
                  {t(key)}
                </li>
              ))}
            </ul>
            <a href="#questions" className={styles.textLink}>
              {t('landingMoreQuestions')}
              <IconArrowRight size={18} aria-hidden="true" />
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
          <IconSparkles size={30} aria-hidden="true" />
          <h2 id="cta-title">{t('landingCtaTitle')}</h2>
          <p>{t('landingCtaBody')}</p>
          <Link href="/auth/sign-in" className={styles.primary}>
            {t('landingParentCta')}
            <IconArrowRight size={20} aria-hidden="true" />
          </Link>
        </section>
      </main>
      <footer className={styles.footer}>
        <div>
          <span className={styles.footerBrand}>ruqio.</span>
          <span>{t('tagline')}</span>
        </div>
        <p>{t('landingPreviewNote')}</p>
        <a href="#main">{t('landingBackTop')} ↑</a>
      </footer>
    </div>
  );
}

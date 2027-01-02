import Image from 'next/image';
import styles from './wordmark.module.css';

/** User-confirmed identity: a blooming seed with two leaves, beside lowercase ruqio. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`${styles.lockup} ${className}`}>
      <Image
        className={styles.mark}
        src="/brand/blooming-seed.svg"
        width={48}
        height={54}
        alt=""
        aria-hidden="true"
        unoptimized
      />
      <span className={styles.wordmark}>ruqio</span>
    </span>
  );
}

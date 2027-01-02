import styles from './wordmark.module.css';

/** Stable text identity until the approved Blooming Seed artwork is supplied. */
export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`${styles.wordmark} ${className}`}>ruqio</span>;
}

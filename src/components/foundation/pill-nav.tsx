import Link from 'next/link';

/** Page/section navigation, not a tab widget: native links retain native keyboard behavior. */
export function PillNav({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<{ href: string; label: string; current?: 'page' | 'location' }>;
}) {
  return (
    <nav aria-label={label} className="ruqio-pill-nav">
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.current}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

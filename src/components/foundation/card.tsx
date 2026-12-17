import type { ReactNode } from 'react';
export function Card({
  id,
  title,
  children,
  appearance = 'standard',
}: {
  id: string;
  title: string;
  children: ReactNode;
  appearance?: 'standard' | 'playful';
}) {
  return (
    <section
      id={id}
      className={`ruqio-card ruqio-card--${appearance}`}
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

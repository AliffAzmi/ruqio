import type { ReactNode } from 'react';
export function Card({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="ruqio-card" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

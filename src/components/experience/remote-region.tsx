'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

/** Synthetic remote harness. Device/browser compatibility still requires physical tests. */
export function RemoteRegion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const items = () =>
      [
        ...container.querySelectorAll<HTMLElement>(
          'a[href],button:not(:disabled),select:not(:disabled),[tabindex="0"]',
        ),
      ].filter((element) => element.getClientRects().length > 0 && !element.closest('[inert]'));
    items()[0]?.focus({ preventScroll: true });
    function handleKey(event: KeyboardEvent) {
      const active = document.activeElement as HTMLElement | null;
      if (!active || !container?.contains(active)) return;
      if (event.key === 'Escape' || event.key === 'BrowserBack') {
        event.preventDefault();
        router.push('/');
        return;
      }
      // Preserve native select behavior. Tab remains available everywhere.
      if (
        active.tagName === 'SELECT' ||
        !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)
      )
        return;
      const rect = active.getBoundingClientRect();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
      const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
      const target = items()
        .filter((item) => item !== active)
        .map((item) => {
          const candidate = item.getBoundingClientRect();
          const dx = candidate.x + candidate.width / 2 - x;
          const dy = candidate.y + candidate.height / 2 - y;
          return {
            item,
            forward: (horizontal ? dx : dy) * direction,
            distance: Math.hypot(dx, dy),
          };
        })
        .filter((item) => item.forward > 1)
        .sort((a, b) => a.distance - b.distance)[0];
      event.preventDefault();
      target?.item.focus();
    }
    container.addEventListener('keydown', handleKey);
    return () => container.removeEventListener('keydown', handleKey);
  }, [router]);
  return <div ref={root}>{children}</div>;
}

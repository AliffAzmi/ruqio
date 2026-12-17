'use client';

import { useState, type ReactNode } from 'react';

/** Local gallery preference only. OS reduced motion remains effective regardless of this switch. */
export function MotionExample({ label, children }: { label: string; children: ReactNode }) {
  const [reduce, setReduce] = useState(false);
  return (
    <div data-motion={reduce ? 'reduce' : 'system'}>
      <label className="motion-preference">
        <input
          type="checkbox"
          checked={reduce}
          onChange={(event) => setReduce(event.target.checked)}
        />
        {label}
      </label>
      {children}
    </div>
  );
}

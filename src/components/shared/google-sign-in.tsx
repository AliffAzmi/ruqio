'use client';

import { useState } from 'react';
import { Button } from '@/components/foundation/button';

export function GoogleSignIn({
  label,
  errorLabel,
  signedIn = false,
}: {
  label: string;
  errorLabel: string;
  signedIn?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function submit() {
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch(`/api/auth/${signedIn ? 'sign-out' : 'sign-in/social'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          signedIn
            ? {}
            : { provider: 'google', callbackURL: `${window.location.origin}/auth/sign-in` },
        ),
      });
      if (!response.ok) throw new Error('Sign-in unavailable');
      if (signedIn) {
        window.location.reload();
        return;
      }
      const result = await response.json();
      const target = new URL(result.url);
      if (target.origin !== 'https://accounts.google.com')
        throw new Error('Invalid sign-in destination');
      window.location.assign(target.toString());
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return (
    <>
      <Button onClick={submit} busy={busy}>
        {label}
      </Button>
      {failed && <p role="alert">{errorLabel}</p>}
    </>
  );
}

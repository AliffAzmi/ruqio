import type { ButtonHTMLAttributes } from 'react';

export function Button({
  className = '',
  type = 'button',
  tone = 'primary',
  busy = false,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'primary' | 'secondary' | 'positive' | 'danger';
  busy?: boolean;
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`ruqio-button ruqio-button--${tone} ${className}`}
    />
  );
}

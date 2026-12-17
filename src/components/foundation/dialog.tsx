'use client';
import { useId, useRef } from 'react';
import { Button } from './button';
export function Dialog({
  trigger,
  title,
  description,
  cancel,
  confirm,
}: {
  trigger: string;
  title: string;
  description: string;
  cancel: string;
  confirm: string;
}) {
  const id = useId(),
    dialog = useRef<HTMLDialogElement>(null),
    triggerRef = useRef<HTMLButtonElement>(null),
    cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          dialog.current?.showModal();
          cancelRef.current?.focus();
        }}
      >
        {trigger}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        onClose={() => triggerRef.current?.focus()}
        onKeyDown={(event) => {
          if (event.repeat && event.key === 'Enter') event.preventDefault();
          if (event.key === 'Tab') {
            const items = [
              ...event.currentTarget.querySelectorAll<HTMLElement>(
                'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
              ),
            ].filter((element) => element.getClientRects().length > 0);
            const first = items[0],
              last = items.at(-1);
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }
        }}
      >
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-description`}>{description}</p>
        <div className="dialog-actions">
          <button ref={cancelRef} type="button" onClick={() => dialog.current?.close()}>
            {cancel}
          </button>
          <Button onClick={() => dialog.current?.close()}>{confirm}</Button>
        </div>
      </dialog>
    </>
  );
}

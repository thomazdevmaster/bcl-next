'use client';

import { useState, useSyncExternalStore } from 'react';

interface ShareButtonsProps {
  title: string;
  text?: string;
  className?: string;
  /** Só ícones, para caber ao lado dos metadados. */
  compact?: boolean;
}

const pillClass =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--foreground)] no-underline transition-colors hover:border-[var(--primary)] hover:text-[var(--color-brand-strong)] hover:no-underline';

const iconButtonClass =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] no-underline transition-colors hover:border-[var(--primary)] hover:text-[var(--color-brand-strong)] hover:no-underline';

const COPIED_MESSAGE = 'Link copiado.';

const subscribeToNothing = () => () => {};

export function ShareButtons({ title, text, className = '', compact = false }: ShareButtonsProps) {
  const buttonClass = compact ? iconButtonClass : pillClass;
  const url = useSyncExternalStore(subscribeToNothing, () => window.location.href, () => '');
  const canShare = useSyncExternalStore(subscribeToNothing, () => typeof navigator.share === 'function', () => false);
  const [status, setStatus] = useState('');

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus(COPIED_MESSAGE);
    } catch {
      setStatus('Não foi possível copiar o link.');
    }
  };

  const shareNative = async () => {
    try {
      await navigator.share({ title, text, url: window.location.href });
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === 'AbortError') return;
      await copyLink();
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const whatsappText = encodeURIComponent(`${title} ${url}`);

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-2">
        {canShare ? (
          <button type="button" className={buttonClass} aria-label={compact ? 'Compartilhar' : undefined} onClick={() => void shareNative()}>
            <span className="material-icons text-lg" aria-hidden>
              ios_share
            </span>
            {compact ? null : 'Compartilhar'}
          </button>
        ) : null}
        <a
          className={buttonClass}
          href={`https://wa.me/?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartilhar no WhatsApp (abre em nova aba)"
        >
          <span className="material-icons text-lg" aria-hidden>
            chat
          </span>
          {compact ? null : 'WhatsApp'}
        </a>
        <a
          className={buttonClass}
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartilhar no Facebook (abre em nova aba)"
        >
          <span className="material-icons text-lg" aria-hidden>
            thumb_up
          </span>
          {compact ? null : 'Facebook'}
        </a>
        <button type="button" className={buttonClass} aria-label={compact ? 'Copiar link' : undefined} onClick={() => void copyLink()}>
          <span className="material-icons text-lg" aria-hidden>
            {status === COPIED_MESSAGE ? 'check' : 'link'}
          </span>
          {compact ? null : 'Copiar link'}
        </button>
      </div>
      <p className={`text-sm text-[var(--muted)] ${compact ? 'sr-only' : 'mt-2 min-h-5'}`} role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}

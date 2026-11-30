// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShareButtons } from './ShareButtons';

describe('ShareButtons', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('copiesTheCurrentLinkAndAnnouncesIt', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    render(<ShareButtons title="Retreta" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copiar link' }));

    expect(await screen.findByText('Link copiado.')).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(window.location.href);
  });

  it('linksToWhatsAppAndFacebookWithTheEncodedUrl', () => {
    render(<ShareButtons title="Retreta" />);

    const whatsapp = screen.getByRole('link', { name: /WhatsApp/ });
    expect(whatsapp.getAttribute('href')).toContain('https://wa.me/?text=');
    expect(whatsapp.getAttribute('href')).toContain(encodeURIComponent(window.location.href));
    expect(screen.getByRole('link', { name: /Facebook/ }).getAttribute('href')).toContain(encodeURIComponent(window.location.href));
    expect(screen.queryByRole('button', { name: 'Compartilhar' })).toBeNull();
  });

  it('offersTheNativeShareSheetWhenAvailable', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });

    render(<ShareButtons title="Retreta" text="Resumo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Compartilhar' }));

    expect(share).toHaveBeenCalledWith({ title: 'Retreta', text: 'Resumo', url: window.location.href });
    Reflect.deleteProperty(navigator, 'share');
  });

  it('keepsAccessibleNamesAndConfirmsCopyInCompactMode', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    render(<ShareButtons title="Retreta" compact />);
    const copy = screen.getByRole('button', { name: 'Copiar link' });
    expect(copy.textContent).toBe('link');
    expect(screen.getByRole('link', { name: /WhatsApp/ }).textContent).toBe('chat');

    fireEvent.click(copy);
    expect(await screen.findByText('Link copiado.')).toBeTruthy();
    expect(copy.textContent).toBe('check');
  });
});

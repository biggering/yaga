import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChordSheetModal } from '../components/ChordSheetModal';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('ChordSheetModal', () => {
  it('renders SVG diagram and voicing switcher for known chords with multiple voicings', () => {
    const onClose = vi.fn();
    render(<ChordSheetModal chordName="Am7" onClose={onClose} />);

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('img', { name: /Am7 chord fingering/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Open Voicing/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Barre \(Fret 5\)/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Barre \(Fret 5\)/i }));
    expect(screen.getByText(/Strings \(E A D G B e\): 5 7 5 5 5 5/i)).toBeTruthy();
  });

  it('renders graceful fallback for unknown chords and closes on Escape, close button, and backdrop', () => {
    const onClose = vi.fn();
    render(<ChordSheetModal chordName="F#m11" onClose={onClose} />);

    expect(screen.getByText(/Diagram not in library yet/i)).toBeTruthy();
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: /Close F#m11 chord diagram/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(dialog.parentElement!);

    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('traps Tab focus even when activeElement falls outside focusable buttons and restores overflow on unmount', () => {
    const onClose = vi.fn();
    const { unmount } = render(<ChordSheetModal chordName="Am7" onClose={onClose} />);

    // Focus falls on body, then Tab should pull focus into the modal
    document.body.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    const closeBtn = screen.getByRole('button', { name: /Close Am7 chord diagram/i });
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab from first wraps to last button inside modal
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    const lastBtn = screen.getByRole('button', { name: /Barre \(Fret 5\)/i });
    expect(document.activeElement).toBe(lastBtn);

    unmount();
    expect(document.body.style.overflow).toBe('');
  });
});

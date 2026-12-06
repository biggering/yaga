import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChordSheetModal } from '../components/ChordSheetModal';

afterEach(() => {
  cleanup();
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

  it('renders graceful fallback for unknown chords and closes on Escape', () => {
    const onClose = vi.fn();
    render(<ChordSheetModal chordName="F#m11" onClose={onClose} />);

    expect(screen.getByText(/Diagram not in library yet/i)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

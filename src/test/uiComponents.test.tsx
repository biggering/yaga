import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChordLine } from '../components/ChordLine';
import { PracticeBar } from '../components/PracticeBar';
import { SongDetailPage } from '../pages/SongDetailPage';
import { SongbookPage } from '../pages/SongbookPage';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ChordLine', () => {
  it('binds chords to following words cleanly, preserves adjacent chords, and calls onSelectChord', () => {
    const onSelectChord = vi.fn();
    const { container } = render(
      <ChordLine
        segments={[
          { text: 'to' },
          { chord: 'Am7', text: 'night' },
          { chord: 'Bm7', text: '' },
          { chord: 'Cmaj7', text: ' end' },
        ]}
        onSelectChord={onSelectChord}
      />
    );

    // "to" and "night" stay in one nowrap word group
    const nowrapGroups = container.querySelectorAll('.flex-nowrap');
    const firstWordText = Array.from(nowrapGroups[0].querySelectorAll('.whitespace-pre'))
      .map((n) => n.textContent)
      .join('');
    expect(nowrapGroups[0].textContent).toContain('Am7');
    expect(firstWordText).toBe('tonight');

    fireEvent.click(screen.getByRole('button', { name: 'Cmaj7' }));
    expect(onSelectChord).toHaveBeenCalledWith('Cmaj7');
  });
});

describe('SongbookPage', () => {
  it('filters songs by search query and status chips and resets cleanly', () => {
    render(
      <MemoryRouter>
        <SongbookPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Chamber of Reflection')).toBeTruthy();
    expect(screen.getByText('Duvet')).toBeTruthy();

    const input = screen.getByLabelText(/Search songs by title, artist, or chord/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Mac' } });
    expect(screen.getByText('Chamber of Reflection')).toBeTruthy();
    expect(screen.queryByText('Duvet')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input.value).toBe('');
    expect(screen.getByText('Duvet')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Can Play \(0\)/i }));
    expect(screen.getByText(/No songs match that filter yet/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByText('Duvet')).toBeTruthy();
  });
});

describe('PracticeBar', () => {
  it('updates auto-scroll speed and handles Wake Lock request, OS release, and unmount cleanly', async () => {
    const releaseMock = vi.fn().mockResolvedValue(undefined);
    let releaseListener: (() => void) | null = null;
    const sentinel = {
      release: releaseMock,
      addEventListener: vi.fn((type: string, cb: () => void) => {
        if (type === 'release') releaseListener = cb;
      }),
      removeEventListener: vi.fn(),
    };
    const requestMock = vi.fn().mockResolvedValue(sentinel);
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: requestMock },
    });

    const { unmount } = render(<PracticeBar modalOpen={false} />);

    expect(screen.getByText('2x')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Increase scroll speed' }));
    expect(screen.getByText('3x')).toBeTruthy();

    const awakeBtn = screen.getByRole('button', { name: 'Awake' });
    await act(async () => {
      fireEvent.click(awakeBtn);
    });
    expect(requestMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Awake On' })).toBeTruthy();

    // Simulate OS releasing Wake Lock while page stays visible -> single tap should re-request cleanly
    await act(async () => {
      releaseListener?.();
    });
    expect(screen.getByRole('button', { name: 'Awake' })).toBeTruthy();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Awake' }));
    });
    expect(requestMock).toHaveBeenCalledTimes(2);

    unmount();
    expect(releaseMock).toHaveBeenCalledTimes(1);
  });
});

describe('SongDetailPage', () => {
  it('displays all chord fingering diagrams immediately and cycles voicings in place', () => {
    render(
      <MemoryRouter initialEntries={['/songs/chamber-of-reflection']}>
        <Routes>
          <Route path="/songs/:slug" element={<SongDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    for (const chord of ['Am7', 'Bm7', 'Cmaj7', 'Em', 'Em7']) {
      expect(
        screen.getByRole('img', { name: new RegExp(`^${chord} chord fingering`, 'i') })
      ).toBeTruthy();
    }

    expect(screen.getByText('x 0 2 0 1 0')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Switch Am7 voicing/i }));
    expect(screen.getByText('5 7 5 5 5 5')).toBeTruthy();
  });
});

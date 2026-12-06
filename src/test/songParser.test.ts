import { describe, expect, it } from 'vitest';
import { isSafeHttpsUrl, parseSongMarkdown } from '../lib/songParser';

describe('isSafeHttpsUrl', () => {
  it('accepts valid https URLs', () => {
    expect(isSafeHttpsUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(true);
    expect(isSafeHttpsUrl('https://youtube.com/results?search_query=duvet#top')).toBe(true);
  });

  it('rejects non-https, malformed, or whitespace-injected URLs', () => {
    expect(isSafeHttpsUrl('http://youtube.com')).toBe(false);
    expect(isSafeHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpsUrl('data:text/html,<h1>hi</h1>')).toBe(false);
    expect(isSafeHttpsUrl('https://')).toBe(false);
    expect(isSafeHttpsUrl('https://youtube.com/\nfoo')).toBe(false);
    expect(isSafeHttpsUrl('')).toBe(false);
  });
});

describe('parseSongMarkdown', () => {
  it('parses BOM, CRLF, inline comments, colons in quotes, capo 0, escapes, and body nodes', () => {
    const raw =
      '\uFEFF---\r\n' +
      'title: "Part 1: Test Song" # title comment\r\n' +
      'artist: "Test Artist"\r\n' +
      'status: "working-on"\r\n' +
      'capo: 0 # integer >= 0\r\n' +
      'tuning: "Standard (E A D G B E)"\r\n' +
      'bpm: 90\r\n' +
      'notes:\r\n' +
      '  - "Tip: watch F#m #1 transition"\r\n' +
      'tutorials:\r\n' +
      '  - title: "Lesson: Chords"\r\n' +
      '    channel: "Test Channel"\r\n' +
      '    url: "https://www.youtube.com/watch?v=abc#t=1m"\r\n' +
      '    kind: "video"\r\n' +
      '---\r\n' +
      '\r\n' +
      '## Verse\r\n' +
      '> Repeat \\[x2]\r\n' +
      '[Am7]Hold four [Bm7]beats\r\n' +
      '---\r\n' +
      '| [G] [Em] |\r\n';

    const song = parseSongMarkdown(raw, 'test-song');
    expect(song.slug).toBe('test-song');
    expect(song.title).toBe('Part 1: Test Song');
    expect(song.capo).toBe(0);
    expect(song.bpm).toBe(90);
    expect(song.chords).toEqual(['Am7', 'Bm7', 'G', 'Em']);
    expect(song.notes).toEqual(['Tip: watch F#m #1 transition']);
    expect(song.tutorials[0].url).toBe('https://www.youtube.com/watch?v=abc#t=1m');

    expect(song.body[0]).toEqual({ kind: 'section', title: 'Verse' });
    expect(song.body[1]).toEqual({ kind: 'cue', text: 'Repeat \\[x2]' });
    expect(song.body[2]).toEqual({
      kind: 'line',
      segments: [
        { chord: 'Am7', text: 'Hold four ' },
        { chord: 'Bm7', text: 'beats' },
      ],
    });
    expect(song.body[3]).toEqual({
      kind: 'line',
      segments: [{ text: '---' }],
    });
  });

  it('preserves escaped brackets inside chord lines', () => {
    const escapeSong = `---
title: "Escape Test"
artist: "Tester"
status: "can-play"
capo: 2
tuning: "Standard (E A D G B E)"
notes:
  - "Trailing backslash\\\\"
---

##   
[C]Play \\[x2] cleanly
`;
    const song = parseSongMarkdown(escapeSong, 'escape-test');
    expect(song.chords).toEqual(['C']);
    expect(song.notes).toEqual(['Trailing backslash\\']);
    expect(song.body).toEqual([
      {
        kind: 'line',
        segments: [{ chord: 'C', text: 'Play [x2] cleanly' }],
      },
    ]);
  });

  it('rejects whitespace or hex strings for capo and bpm', () => {
    expect(() =>
      parseSongMarkdown(
        `---
title: "Bad Capo"
artist: "A"
status: "working-on"
capo: " "
tuning: "Standard"
---
[G]Hi
`,
        'bad-capo'
      )
    ).toThrow(/capo/i);

    expect(() =>
      parseSongMarkdown(
        `---
title: "Bad BPM"
artist: "A"
status: "working-on"
capo: 0
bpm: "0x40"
tuning: "Standard"
---
[G]Hi
`,
        'bad-bpm'
      )
    ).toThrow(/bpm/i);
  });

  it('throws on missing required fields, unsafe URLs, or empty chords', () => {
    expect(() =>
      parseSongMarkdown(
        `---
title: "Missing Capo"
artist: "A"
status: "working-on"
tuning: "Standard"
---
[G]Hi
`,
        'missing-capo'
      )
    ).toThrow(/capo/i);

    expect(() =>
      parseSongMarkdown(
        `---
title: "Bad Link"
artist: "A"
status: "working-on"
capo: 0
tuning: "Standard"
tutorials:
  - title: "Bad"
    channel: "Chan"
    url: "javascript:alert(1)"
    kind: "video"
---
[G]Hi
`,
        'bad-link'
      )
    ).toThrow(/url/i);

    expect(() =>
      parseSongMarkdown(
        `---
title: "No Chords"
artist: "A"
status: "working-on"
capo: 0
tuning: "Standard"
---
Just plain text
`,
        'no-chords'
      )
    ).toThrow(/chord/i);
  });
});

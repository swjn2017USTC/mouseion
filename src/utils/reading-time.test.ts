import { describe, expect, it } from 'vitest';

import { readingTime } from './reading-time';

describe('readingTime', () => {
  it('returns 1 for empty string', () => {
    expect(readingTime('')).toBe(1);
  });

  it('returns 1 for a single word', () => {
    expect(readingTime('hello')).toBe(1);
  });

  it('counts words correctly at default 200 wpm', () => {
    // 200 words → exactly 1 min
    const text = Array(200).fill('word').join(' ');
    expect(readingTime(text)).toBe(1);
  });

  it('rounds up to next minute', () => {
    // 201 words at 200 wpm → ceil(1.005) = 2
    const text = Array(201).fill('word').join(' ');
    expect(readingTime(text)).toBe(2);
  });

  it('respects custom wpm', () => {
    const text = Array(100).fill('word').join(' ');
    expect(readingTime(text, 50)).toBe(2);
  });

  it('never returns less than 1 minute', () => {
    expect(readingTime('one two three', 10000)).toBe(1);
  });

  it('estimates CJK prose by character count, not by whitespace', () => {
    // 800 Chinese characters ≈ 2 minutes at 400 characters per minute.
    const text = '汉'.repeat(800);
    expect(readingTime(text)).toBe(2);
  });

  it('ignores spaces inside CJK text instead of treating a paragraph as one word', () => {
    const text = '阅'.repeat(400);
    expect(readingTime(text)).toBe(1);
    expect(readingTime(text + text)).toBe(2);
  });

  it('adds Latin words and CJK characters for mixed-language posts', () => {
    // 100 words (0.5 min) + 400 characters (1 min) → 2 minutes.
    const text = `${Array(100).fill('word').join(' ')} ${'文'.repeat(400)}`;
    expect(readingTime(text)).toBe(2);
  });
});

import { describe, expect, it } from 'vitest';
import {
  addDays,
  formatDayLabel,
  isValidDateKey,
  toDateKey,
} from './dates';

describe('dates', () => {
  it('formats local date keys', () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('validates date keys', () => {
    expect(isValidDateKey('2026-12-12')).toBe(true);
    expect(isValidDateKey('2026-02-31')).toBe(false);
    expect(isValidDateKey('12.12.2026')).toBe(false);
    expect(isValidDateKey(undefined)).toBe(false);
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('labels yesterday, today, tomorrow and other days', () => {
    const today = '2026-12-12';
    expect(formatDayLabel('2026-12-12', today).title).toBe('Сегодня');
    expect(formatDayLabel('2026-12-13', today).title).toBe('Завтра');
    expect(formatDayLabel('2026-12-11', today).title).toBe('Вчера');
    expect(formatDayLabel('2026-12-15', today).title).toBe('Вторник');
    expect(formatDayLabel('2026-12-15', today).subtitle).toBe('15 декабря');
    expect(formatDayLabel('2027-01-02', today).subtitle).toContain('2027');
  });
});

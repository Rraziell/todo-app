/**
 * Даты задач хранятся строкой YYYY-MM-DD по ЛОКАЛЬНОМУ времени пользователя.
 * toISOString() не подходит: он считает по UTC, и ночью «сегодня» может оказаться вчерашним.
 */
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const pad = (value: number): string => String(value).padStart(2, '0');

export function toDateKey(source: Date | number): string {
  const date = typeof source === 'number' ? new Date(source) : source;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) {
    return false;
  }
  const date = parseDateKey(value);
  // Отсекаем несуществующие даты вроде 2026-02-31
  return toDateKey(date) === value;
}

export function addDays(key: string, amount: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

export interface DayLabel {
  title: string;
  subtitle: string;
}

/** «Сегодня / Завтра / Вчера» или день недели, плюс дата словами. */
export function formatDayLabel(key: string, today: string = todayKey()): DayLabel {
  const date = parseDateKey(key);
  const sameYear = date.getFullYear() === parseDateKey(today).getFullYear();

  const subtitle = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);

  let title: string;
  if (key === today) {
    title = 'Сегодня';
  } else if (key === addDays(today, 1)) {
    title = 'Завтра';
  } else if (key === addDays(today, -1)) {
    title = 'Вчера';
  } else {
    title = capitalize(
      new Intl.DateTimeFormat('ru-RU', { weekday: 'long' }).format(date),
    );
  }

  return { title, subtitle };
}

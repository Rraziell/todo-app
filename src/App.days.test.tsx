import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { STORAGE_KEYS } from './utils/storage';
import { addDays, todayKey } from './utils/dates';

describe('Планирование по дням', () => {
  beforeEach(() => {
    window.localStorage.setItem(STORAGE_KEYS.USER_NAME, 'Алексей');
  });

  it('планирует задачи на другой день и показывает только задачи выбранного дня', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Новая задача'), 'Задача на сегодня{enter}');
    expect(screen.getByText('Задача на сегодня')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Следующий день' }));
    expect(screen.getByRole('heading', { name: 'Завтра' })).toBeInTheDocument();
    expect(screen.queryByText('Задача на сегодня')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Новая задача'), 'Задача на завтра{enter}');
    expect(screen.getByText('Задача на завтра')).toBeInTheDocument();

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.TODOS)!);
    const tomorrowTask = saved.find((t: { text: string }) => t.text === 'Задача на завтра');
    expect(tomorrowTask.date).toBe(addDays(todayKey(), 1));

    await user.click(screen.getByRole('button', { name: 'Сегодня' }));
    expect(screen.getByText('Задача на сегодня')).toBeInTheDocument();
    expect(screen.queryByText('Задача на завтра')).not.toBeInTheDocument();
  });

  it('предлагает перенести невыполненные задачи прошлых дней на сегодня', async () => {
    const user = userEvent.setup();
    const yesterday = addDays(todayKey(), -1);
    const now = Date.now();
    window.localStorage.setItem(
      STORAGE_KEYS.TODOS,
      JSON.stringify([
        { id: '1', text: 'Забытая задача', completed: false, categoryId: 'work', date: yesterday, completedAt: null, createdAt: now, updatedAt: now },
      ]),
    );
    render(<App />);

    expect(screen.queryByText('Забытая задача')).not.toBeInTheDocument();
    expect(screen.getByText(/Не выполнено с прошлых дней: 1/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Перенести на сегодня/ }));
    expect(screen.getByText('Забытая задача')).toBeInTheDocument();
    expect(screen.queryByText(/Не выполнено с прошлых дней/)).not.toBeInTheDocument();
  });

  it('записывает дату выполнения задачи', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Новая задача'), 'Сделать дело{enter}');
    await user.click(screen.getByRole('checkbox', { name: /Сделать дело/ }));

    let saved = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.TODOS)!);
    expect(typeof saved[0].completedAt).toBe('number');

    await user.click(screen.getByRole('checkbox', { name: /Сделать дело/ }));
    saved = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.TODOS)!);
    expect(saved[0].completedAt).toBeNull();
  });
});

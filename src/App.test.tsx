import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { todayKey } from './utils/dates';
import { STORAGE_KEYS } from './utils/storage';
import { MAX_TASK_LENGTH } from './utils/validation';

describe('To-Do List App', () => {
  beforeEach(() => {
    window.localStorage.setItem(STORAGE_KEYS.USER_NAME, 'Алексей');
  });

  it('prompts for user name on first visit, validates special chars, and personalizes header', async () => {
    window.localStorage.removeItem(STORAGE_KEYS.USER_NAME);
    const user = userEvent.setup();
    render(<App />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    const nameInput = within(dialog).getByLabelText('Ваше имя');
    await user.type(nameInput, 'Мария@123');
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Спецсимволы и цифры запрещены',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Продолжить' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.clear(nameInput);
    await user.type(nameInput, 'Мария');
    await user.click(within(dialog).getByRole('button', { name: 'Продолжить' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Список дел — Мария' }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.USER_NAME)).toBe('Мария');

    // Can also update user name via header button
    await user.click(screen.getByRole('button', { name: 'Изменить имя' }));
    const editDialog = screen.getByRole('dialog');
    const editInput = within(editDialog).getByLabelText('Ваше имя');
    await user.clear(editInput);
    await user.type(editInput, 'Анна');
    await user.click(
      within(editDialog).getByRole('button', { name: 'Сохранить' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Список дел — Анна' }),
    ).toBeInTheDocument();
  });
  it('validates empty and overly long task submissions', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText('Новая задача');
    const addButton = screen.getByRole('button', { name: 'Добавить' });

    await user.click(addButton);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Введите текст задачи — пустую задачу добавить нельзя',
    );
    expect(input).toHaveAttribute('aria-invalid', 'true');

    await user.type(input, '    ');
    await user.click(addButton);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'x'.repeat(MAX_TASK_LENGTH + 5));
    await user.click(addButton);
    expect(screen.getByRole('alert')).toHaveTextContent(
      `Максимум ${MAX_TASK_LENGTH} символов`,
    );

    await user.clear(input);
    await user.type(input, 'Задача <script>@#$');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Спецсимволы запрещены',
    );
    await user.click(addButton);
    expect(screen.queryByText('Задача <script>@#$')).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'Подготовить презентацию');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await user.click(addButton);
    expect(screen.getByText('Подготовить презентацию')).toBeInTheDocument();
  });

  it('adds, toggles, edits, deletes tasks and persists to localStorage', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText('Новая задача');
    const categorySelect = screen.getByRole('combobox', {
      name: 'Раздел задачи',
    });
    await user.click(categorySelect);
    await user.click(screen.getByRole('option', { name: 'Работа' }));
    await user.type(input, 'Сделать тестовое задание{enter}');

    expect(screen.getByText('Сделать тестовое задание')).toBeInTheDocument();
    expect(screen.getByText('Осталось: 1 из 1')).toBeInTheDocument();

    const checkbox = screen.getByRole('checkbox', {
      name: /Сделать тестовое задание/i,
    });
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
    await user.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('100%')).toBeInTheDocument();

    const savedRaw = window.localStorage.getItem(STORAGE_KEYS.TODOS);
    expect(savedRaw).toBeTruthy();
    const saved = JSON.parse(savedRaw!);
    expect(saved).toHaveLength(1);
    expect(saved[0].completed).toBe(true);
    expect(saved[0].categoryId).toBe('work');

    await user.click(
      screen.getByRole('button', { name: /Редактировать задачу/i }),
    );
    const editInput = screen.getByLabelText('Редактировать текст задачи');
    await user.clear(editInput);
    await user.keyboard('{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Введите текст задачи',
    );

    await user.type(editInput, 'Отправить ссылку на GitHub{Enter}');
    expect(screen.getByText('Отправить ссылку на GitHub')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Удалить задачу/i }));
    await waitFor(() => {
      expect(
        screen.queryByText('Отправить ссылку на GitHub'),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByText('На этот день задач нет')).toBeInTheDocument();
  });

  it('supports default and custom categories with filtering and reassignment on delete', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open custom category creation
    await user.click(screen.getByRole('button', { name: 'Создать' }));
    const catInput = screen.getByLabelText('Название нового раздела');

    // Duplicate validation
    await user.type(catInput, 'Работа');
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Такой раздел уже существует',
    );

    // Valid custom category
    await user.clear(catInput);
    await user.type(catInput, 'Учёба');
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    const categoryTabs = screen.getByRole('tablist', {
      name: 'Фильтр по разделам',
    });
    expect(within(categoryTabs).getByText('Учёба')).toBeInTheDocument();

    // Add one task to "Машина" and one to "Учёба"
    const taskInput = screen.getByLabelText('Новая задача');
    const select = screen.getByRole('combobox', { name: 'Раздел задачи' });

    await user.click(select);
    await user.click(screen.getByRole('option', { name: 'Машина' }));
    await user.type(taskInput, 'Поменять масло{enter}');

    await user.click(select);
    await user.click(screen.getByRole('option', { name: 'Учёба' }));
    await user.type(taskInput, 'Прочитать главу по React{enter}');

    // Filter by "Машина"
    await user.click(within(categoryTabs).getByRole('tab', { name: /Машина/i }));
    expect(screen.getByText('Поменять масло')).toBeInTheDocument();
    expect(
      screen.queryByText('Прочитать главу по React'),
    ).not.toBeInTheDocument();

    // Switch back to "Все" and delete custom category "Учёба"
    await user.click(within(categoryTabs).getByRole('tab', { name: /Все/i }));
    await user.click(
      screen.getByRole('button', { name: 'Удалить раздел «Учёба»' }),
    );
    expect(within(categoryTabs).queryByText('Учёба')).not.toBeInTheDocument();
    // Task remains in list reassigned to default category ("Личное")
    expect(screen.getByText('Прочитать главу по React')).toBeInTheDocument();
  });

  it('restores tasks from localStorage on page reload and filters them', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      STORAGE_KEYS.TODOS,
      JSON.stringify([
        {
          id: 't1',
          text: 'Активная задача',
          completed: false,
          categoryId: 'health',
          date: todayKey(),
          completedAt: null,
          createdAt: 1000,
          updatedAt: 1000,
        },
        {
          id: 't2',
          text: 'Готовая задача',
          completed: true,
          categoryId: 'home',
          date: todayKey(),
          completedAt: 2000,
          createdAt: 2000,
          updatedAt: 2000,
        },
      ]),
    );

    render(<App />);

    expect(screen.getByText('Активная задача')).toBeInTheDocument();
    expect(screen.getByText('Готовая задача')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();

    const tablist = screen.getByRole('tablist', { name: 'Фильтр задач' });

    await user.click(within(tablist).getByRole('tab', { name: /Активные/i }));
    expect(screen.getByText('Активная задача')).toBeInTheDocument();
    expect(screen.queryByText('Готовая задача')).not.toBeInTheDocument();

    await user.click(within(tablist).getByRole('tab', { name: /Выполненные/i }));
    expect(screen.queryByText('Активная задача')).not.toBeInTheDocument();
    expect(screen.getByText('Готовая задача')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Очистить выполненные/i }),
    );
    expect(screen.getByText('Нет выполненных задач')).toBeInTheDocument();
  });

  it('toggles light and dark theme and persists preference', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    await user.click(
      screen.getByRole('button', { name: /Включить тёмную тему/i }),
    );
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBe('dark');
  });

  it('follows system theme until user manually overrides it', async () => {
    const user = userEvent.setup();
    let listeners: Array<(e: MediaQueryListEvent) => void> = [];
    let systemMatchesDark = true;

    const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
      matches: systemMatchesDark,
      media: query,
      onchange: null,
      addEventListener: (_event: string, cb: (e: MediaQueryListEvent) => void) => {
        listeners.push(cb);
      },
      removeEventListener: (
        _event: string,
        cb: (e: MediaQueryListEvent) => void,
      ) => {
        listeners = listeners.filter((l) => l !== cb);
      },
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    vi.stubGlobal('matchMedia', matchMediaMock);

    try {
      render(<App />);

      // Detects dark system theme automatically without saving manual override
      expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
      expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBeNull();

      // Follows OS theme change to light
      act(() => {
        systemMatchesDark = false;
        listeners.forEach((cb) =>
          cb({ matches: false } as MediaQueryListEvent),
        );
      });
      expect(document.documentElement).toHaveAttribute('data-theme', 'light');

      // Manual toggle overrides system theme and persists to localStorage
      await user.click(
        screen.getByRole('button', { name: /Включить тёмную тему/i }),
      );
      expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
      expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBe('dark');

      // Further OS theme changes do not override manual selection
      act(() => {
        listeners.forEach((cb) =>
          cb({ matches: false } as MediaQueryListEvent),
        );
      });
      expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

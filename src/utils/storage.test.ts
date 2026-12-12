import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_CATEGORY_ID } from '../constants/categories';
import type { Category, Todo } from '../types/todo';
import {
  loadCategoryFilter,
  loadCustomCategories,
  loadFilter,
  loadTheme,
  loadTodos,
  loadUserName,
  saveCategoryFilter,
  saveCustomCategories,
  saveFilter,
  saveTheme,
  saveTodos,
  saveUserName,
  STORAGE_KEYS,
} from './storage';

describe('client-side storage', () => {
  it('saves and loads valid todos', () => {
    const todos: Todo[] = [
      {
        id: '1',
        text: 'Настроить тесты',
        completed: false,
        categoryId: 'work',
        date: '2026-12-12',
        completedAt: null,
        createdAt: 1000,
        updatedAt: 1000,
      },
    ];

    const saveResult = saveTodos(todos);
    expect(saveResult).toEqual({ ok: true });
    expect(loadTodos()).toEqual(todos);
  });

  it('migrates legacy todos without categoryId to default category', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.TODOS,
      JSON.stringify([
        {
          id: 'legacy-1',
          text: 'Старая задача',
          completed: false,
          createdAt: 1000,
          updatedAt: 1000,
        },
      ]),
    );

    const loaded = loadTodos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].categoryId).toBe(DEFAULT_CATEGORY_ID);
  });

  it('migrates legacy todos without date to their creation day', () => {
    const created = new Date(2026, 11, 10, 15, 30).getTime();
    window.localStorage.setItem(
      STORAGE_KEYS.TODOS,
      JSON.stringify([
        { id: 'a', text: 'Без даты', completed: false, createdAt: created, updatedAt: created },
        { id: 'b', text: 'Сделана', completed: true, createdAt: created, updatedAt: created + 5 },
        { id: 'c', text: 'Битая дата', completed: false, date: '2026-02-31', createdAt: created, updatedAt: created },
      ]),
    );

    const [a, b, c] = loadTodos();
    expect(a.date).toBe('2026-12-10');
    expect(a.completedAt).toBeNull();
    expect(b.completedAt).toBe(created + 5);
    expect(c.date).toBe('2026-12-10');
  });

  it('returns empty array on corrupted JSON or non-array data', () => {
    window.localStorage.setItem(STORAGE_KEYS.TODOS, '{broken json');
    expect(loadTodos()).toEqual([]);

    window.localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify({ a: 1 }));
    expect(loadTodos()).toEqual([]);
  });

  it('filters out malformed todo records while keeping valid ones', () => {
    const mixed = [
      {
        id: 'valid-1',
        text: 'Валидная задача',
        completed: true,
        categoryId: 'home',
        createdAt: 123,
        updatedAt: 456,
      },
      { id: '', text: 'Без id', completed: false, createdAt: 1, updatedAt: 1 },
      { id: 'bad-2', text: '   ', completed: false, createdAt: 1, updatedAt: 1 },
      { id: 'bad-3', text: 'Нет даты', completed: 'yes' },
    ];

    window.localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(mixed));
    const loaded = loadTodos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('valid-1');
  });

  it('handles storage quota errors gracefully when saving', () => {
    const spy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

    const result = saveTodos([]);
    expect(result.ok).toBe(false);
    expect(result.error).toBe('QuotaExceededError');

    spy.mockRestore();
  });

  it('persists and loads custom categories, theme, and filters', () => {
    const custom: Category[] = [
      { id: 'cat-1', name: 'Учёба', color: '#14b8a6', isCustom: true },
    ];
    expect(saveCustomCategories(custom)).toEqual({ ok: true });
    expect(loadCustomCategories()).toEqual(custom);

    saveTheme('dark');
    expect(loadTheme()).toBe('dark');

    saveFilter('completed');
    expect(loadFilter()).toBe('completed');

    saveCategoryFilter('car');
    expect(loadCategoryFilter()).toBe('car');

    expect(saveUserName('Дмитрий')).toEqual({ ok: true });
    expect(loadUserName()).toBe('Дмитрий');

    window.localStorage.setItem(STORAGE_KEYS.USER_NAME, 'Bad@Name!');
    expect(loadUserName()).toBeNull();
  });
});

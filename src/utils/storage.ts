import {
  DEFAULT_CATEGORIES,
  DEFAULT_CATEGORY_ID,
} from '../constants/categories';
import type {
  Category,
  CategoryFilter,
  FilterType,
  StorageSaveResult,
  Theme,
  Todo,
} from '../types/todo';
import { isValidDateKey, toDateKey } from './dates';
import {
  ALLOWED_USER_NAME_PATTERN,
  MAX_CATEGORY_LENGTH,
  MAX_TASK_LENGTH,
  MAX_USER_NAME_LENGTH,
  MIN_USER_NAME_LENGTH,
} from './validation';

export const STORAGE_KEYS = {
  TODOS: 'todo-app:tasks:v1',
  CUSTOM_CATEGORIES: 'todo-app:custom-categories:v1',
  THEME: 'todo-app:theme:v1',
  FILTER: 'todo-app:filter:v1',
  CATEGORY_FILTER: 'todo-app:category-filter:v1',
  USER_NAME: 'todo-app:user-name:v1',
} as const;

function isValidTodoShape(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.text === 'string' &&
    candidate.text.trim().length > 0 &&
    candidate.text.length <= MAX_TASK_LENGTH &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.createdAt === 'number' &&
    Number.isFinite(candidate.createdAt) &&
    typeof candidate.updatedAt === 'number' &&
    Number.isFinite(candidate.updatedAt)
  );
}

/**
 * Safely reads and validates persisted tasks from localStorage.
 * Migrates legacy tasks: no categoryId -> DEFAULT_CATEGORY_ID,
 * no date -> day of creation, no completedAt -> updatedAt for completed tasks.
 */
export function loadTodos(): Todo[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.TODOS);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidTodoShape).map((item) => ({
      id: item.id as string,
      text: item.text as string,
      completed: item.completed as boolean,
      categoryId:
        typeof item.categoryId === 'string' && item.categoryId.trim().length > 0
          ? item.categoryId
          : DEFAULT_CATEGORY_ID,
      date: isValidDateKey(item.date)
        ? item.date
        : toDateKey(item.createdAt as number),
      completedAt: item.completed
        ? typeof item.completedAt === 'number' &&
          Number.isFinite(item.completedAt)
          ? item.completedAt
          : (item.updatedAt as number)
        : null,
      createdAt: item.createdAt as number,
      updatedAt: item.updatedAt as number,
    }));
  } catch {
    return [];
  }
}

/**
 * Safely persists tasks to localStorage.
 */
export function saveTodos(todos: Todo[]): StorageSaveResult {
  try {
    window.localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Не удалось сохранить задачи в браузере';
    return { ok: false, error: message };
  }
}

function isValidCustomCategory(value: unknown): value is Category {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    candidate.name.length <= MAX_CATEGORY_LENGTH &&
    typeof candidate.color === 'string' &&
    candidate.color.trim().length > 0
  );
}

export function loadCustomCategories(): Category[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CUSTOM_CATEGORIES);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const defaultIds = new Set(DEFAULT_CATEGORIES.map((c) => c.id));
    return parsed
      .filter(isValidCustomCategory)
      .filter((c) => !defaultIds.has(c.id))
      .map((c) => ({ ...c, isCustom: true }));
  } catch {
    return [];
  }
}

export function saveCustomCategories(categories: Category[]): StorageSaveResult {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.CUSTOM_CATEGORIES,
      JSON.stringify(categories),
    );
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Не удалось сохранить разделы';
    return { ok: false, error: message };
  }
}

export function getSystemTheme(): Theme {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function loadSavedTheme(): Theme | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    return null;
  } catch {
    return null;
  }
}

export function loadTheme(): Theme {
  return loadSavedTheme() ?? getSystemTheme();
}

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore storage errors for non-critical UI preferences.
  }
}

export function loadFilter(): FilterType {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.FILTER);
    if (saved === 'all' || saved === 'active' || saved === 'completed') {
      return saved;
    }
    return 'all';
  } catch {
    return 'all';
  }
}

export function saveFilter(filter: FilterType): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.FILTER, filter);
  } catch {
    // Ignore storage errors for non-critical UI preferences.
  }
}

export function loadCategoryFilter(): CategoryFilter {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.CATEGORY_FILTER);
    return saved && saved.trim().length > 0 ? saved : 'all';
  } catch {
    return 'all';
  }
}

export function saveCategoryFilter(categoryFilter: CategoryFilter): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.CATEGORY_FILTER, categoryFilter);
  } catch {
    // Ignore storage errors for non-critical UI preferences.
  }
}

export function loadUserName(): string | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.USER_NAME);
    if (!saved) {
      return null;
    }
    const normalized = saved.replace(/\s+/g, ' ').trim();
    if (
      normalized.length < MIN_USER_NAME_LENGTH ||
      normalized.length > MAX_USER_NAME_LENGTH ||
      !ALLOWED_USER_NAME_PATTERN.test(normalized)
    ) {
      return null;
    }
    return normalized;
  } catch {
    return null;
  }
}

export function saveUserName(name: string): StorageSaveResult {
  try {
    window.localStorage.setItem(STORAGE_KEYS.USER_NAME, name);
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Не удалось сохранить имя';
    return { ok: false, error: message };
  }
}

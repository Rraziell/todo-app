import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CUSTOM_CATEGORY_COLORS,
  DEFAULT_CATEGORIES,
  DEFAULT_CATEGORY_ID,
} from '../constants/categories';
import type {
  Category,
  CategoryFilter,
  FilterType,
  Theme,
  Todo,
} from '../types/todo';
import {
  getSystemTheme,
  loadCategoryFilter,
  loadCustomCategories,
  loadFilter,
  loadSavedTheme,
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
} from '../utils/storage';
import { todayKey } from '../utils/dates';
import {
  validateCategoryName,
  validateTaskText,
  validateUserName,
} from '../utils/validation';

function generateId(prefix = ''): string {
  const base =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return prefix ? `${prefix}-${base}` : base;
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(() => loadTodos());
  const todosRef = useRef<Todo[]>(todos);

  const [customCategories, setCustomCategories] = useState<Category[]>(() =>
    loadCustomCategories(),
  );
  const customCategoriesRef = useRef<Category[]>(customCategories);

  const [filter, setFilter] = useState<FilterType>(() => loadFilter());
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() =>
    loadCategoryFilter(),
  );
  const [theme, setTheme] = useState<Theme>(() => loadTheme());
  const hasManualThemeRef = useRef<boolean>(loadSavedTheme() !== null);
  const [userName, setUserName] = useState<string | null>(() => loadUserName());
  const [storageError, setStorageError] = useState<string | null>(null);
  const [today, setToday] = useState<string>(() => todayKey());
  const [selectedDate, setSelectedDate] = useState<string>(() => todayKey());

  const categories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories],
    [customCategories],
  );

  const categoriesMap = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) {
      map.set(category.id, category);
    }
    return map;
  }, [categories]);

  const effectiveCategoryFilter = useMemo(() => {
    if (categoryFilter === 'all') return 'all';
    return categoriesMap.has(categoryFilter) ? categoryFilter : 'all';
  }, [categoryFilter, categoriesMap]);

  const updateTodos = useCallback((updater: (prev: Todo[]) => Todo[]) => {
    const next = updater(todosRef.current);
    todosRef.current = next;
    setTodos(next);
    const result = saveTodos(next);
    setStorageError(
      result.ok ? null : (result.error ?? 'Ошибка сохранения данных'),
    );
  }, []);

  const updateCustomCategories = useCallback(
    (updater: (prev: Category[]) => Category[]) => {
      const next = updater(customCategoriesRef.current);
      customCategoriesRef.current = next;
      setCustomCategories(next);
      const result = saveCustomCategories(next);
      if (!result.ok) {
        setStorageError(result.error ?? 'Ошибка сохранения разделов');
      }
    },
    [],
  );

  // Если вкладка была открыта через полночь, при возврате на неё обновляем «сегодня»
  useEffect(() => {
    const syncToday = () => setToday(todayKey());
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', syncToday);
    return () => {
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', syncToday);
    };
  }, []);

  useEffect(() => {
    saveFilter(filter);
  }, [filter]);

  useEffect(() => {
    saveCategoryFilter(effectiveCategoryFilter);
  }, [effectiveCategoryFilter]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      if (!hasManualThemeRef.current) {
        setTheme(event.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.TODOS) {
        const next = loadTodos();
        todosRef.current = next;
        setTodos(next);
      } else if (event.key === STORAGE_KEYS.CUSTOM_CATEGORIES) {
        const next = loadCustomCategories();
        customCategoriesRef.current = next;
        setCustomCategories(next);
      } else if (event.key === STORAGE_KEYS.THEME) {
        const saved = loadSavedTheme();
        hasManualThemeRef.current = saved !== null;
        setTheme(saved ?? getSystemTheme());
      } else if (event.key === STORAGE_KEYS.FILTER) {
        setFilter(loadFilter());
      } else if (event.key === STORAGE_KEYS.CATEGORY_FILTER) {
        setCategoryFilter(loadCategoryFilter());
      } else if (event.key === STORAGE_KEYS.USER_NAME) {
        setUserName(loadUserName());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addTodo = useCallback(
    (rawText: string, categoryId = DEFAULT_CATEGORY_ID) => {
      const validation = validateTaskText(rawText);
      if (!validation.valid) {
        return validation;
      }

      const validCategoryId = categoriesMap.has(categoryId)
        ? categoryId
        : DEFAULT_CATEGORY_ID;

      const now = Date.now();
      const newTodo: Todo = {
        id: generateId(),
        text: validation.trimmed,
        completed: false,
        categoryId: validCategoryId,
        date: selectedDate,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      };

      updateTodos((prev) => [newTodo, ...prev]);
      return validation;
    },
    [categoriesMap, selectedDate, updateTodos],
  );

  const toggleTodo = useCallback(
    (id: string) => {
      const now = Date.now();
      updateTodos((prev) =>
        prev.map((todo) =>
          todo.id === id
            ? {
                ...todo,
                completed: !todo.completed,
                completedAt: todo.completed ? null : now,
                updatedAt: now,
              }
            : todo,
        ),
      );
    },
    [updateTodos],
  );

  const updateTodo = useCallback(
    (id: string, rawText: string, categoryId?: string) => {
      const validation = validateTaskText(rawText);
      if (!validation.valid) {
        return validation;
      }

      const now = Date.now();
      updateTodos((prev) =>
        prev.map((todo) => {
          if (todo.id !== id) return todo;
          const nextCategoryId =
            categoryId && categoriesMap.has(categoryId)
              ? categoryId
              : todo.categoryId;
          return {
            ...todo,
            text: validation.trimmed,
            categoryId: nextCategoryId,
            updatedAt: now,
          };
        }),
      );
      return validation;
    },
    [categoriesMap, updateTodos],
  );

  const deleteTodo = useCallback(
    (id: string) => {
      updateTodos((prev) => prev.filter((todo) => todo.id !== id));
    },
    [updateTodos],
  );

  const clearCompleted = useCallback(() => {
    // Удаляем выполненные только выбранного дня (и выбранного раздела)
    updateTodos((prev) =>
      prev.filter((todo) => {
        if (!todo.completed || todo.date !== selectedDate) return true;
        if (effectiveCategoryFilter === 'all') return false;
        return todo.categoryId !== effectiveCategoryFilter;
      }),
    );
  }, [effectiveCategoryFilter, selectedDate, updateTodos]);

  const moveOverdueToToday = useCallback(() => {
    const now = Date.now();
    updateTodos((prev) =>
      prev.map((todo) =>
        !todo.completed && todo.date < today
          ? { ...todo, date: today, updatedAt: now }
          : todo,
      ),
    );
  }, [today, updateTodos]);

  const addCategory = useCallback(
    (rawName: string, preferredColor?: string) => {
      const allCategories = [...DEFAULT_CATEGORIES, ...customCategoriesRef.current];
      const validation = validateCategoryName(rawName, allCategories);
      if (!validation.valid) {
        return validation;
      }

      const colorIndex =
        customCategoriesRef.current.length % CUSTOM_CATEGORY_COLORS.length;
      const newCategory: Category = {
        id: generateId('cat'),
        name: validation.trimmed,
        color: preferredColor ?? CUSTOM_CATEGORY_COLORS[colorIndex],
        isCustom: true,
      };

      updateCustomCategories((prev) => [...prev, newCategory]);
      return validation;
    },
    [updateCustomCategories],
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      const target = customCategoriesRef.current.find((c) => c.id === categoryId);
      if (!target) return;

      updateCustomCategories((prev) => prev.filter((c) => c.id !== categoryId));

      // Reassign tasks from deleted custom category to default category
      const now = Date.now();
      updateTodos((prev) =>
        prev.map((todo) =>
          todo.categoryId === categoryId
            ? { ...todo, categoryId: DEFAULT_CATEGORY_ID, updatedAt: now }
            : todo,
        ),
      );

      if (categoryFilter === categoryId) {
        setCategoryFilter('all');
      }
    },
    [categoryFilter, updateCustomCategories, updateTodos],
  );

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    hasManualThemeRef.current = true;
    saveTheme(next);
    setTheme(next);
  }, [theme]);

  const updateUserName = useCallback((rawName: string) => {
    const validation = validateUserName(rawName);
    if (!validation.valid) {
      return validation;
    }

    setUserName(validation.trimmed);
    const result = saveUserName(validation.trimmed);
    if (!result.ok) {
      setStorageError(result.error ?? 'Не удалось сохранить имя');
    }
    return validation;
  }, []);

  const dayTodos = useMemo(
    () => todos.filter((todo) => todo.date === selectedDate),
    [todos, selectedDate],
  );

  const overdueCount = useMemo(
    () => todos.filter((todo) => !todo.completed && todo.date < today).length,
    [todos, today],
  );

  const scopedTodos = useMemo(() => {
    if (effectiveCategoryFilter === 'all') {
      return dayTodos;
    }
    return dayTodos.filter((todo) => todo.categoryId === effectiveCategoryFilter);
  }, [dayTodos, effectiveCategoryFilter]);

  const stats = useMemo(() => {
    const totalCount = scopedTodos.length;
    const completedCount = scopedTodos.filter((todo) => todo.completed).length;
    const activeCount = totalCount - completedCount;
    const progressPercent =
      totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    return {
      totalCount,
      activeCount,
      completedCount,
      progressPercent,
    };
  }, [scopedTodos]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: dayTodos.length };
    for (const todo of dayTodos) {
      const key = categoriesMap.has(todo.categoryId)
        ? todo.categoryId
        : DEFAULT_CATEGORY_ID;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [dayTodos, categoriesMap]);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return scopedTodos.filter((todo) => !todo.completed);
      case 'completed':
        return scopedTodos.filter((todo) => todo.completed);
      default:
        return scopedTodos;
    }
  }, [scopedTodos, filter]);

  return {
    todos,
    today,
    selectedDate,
    setSelectedDate,
    overdueCount,
    moveOverdueToToday,
    filteredTodos,
    categories,
    categoriesMap,
    categoryCounts,
    filter,
    setFilter,
    categoryFilter: effectiveCategoryFilter,
    setCategoryFilter,
    theme,
    toggleTheme,
    userName,
    updateUserName,
    storageError,
    stats,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    addCategory,
    deleteCategory,
  };
}

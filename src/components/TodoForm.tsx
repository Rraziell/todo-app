import { Plus } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';
import { DEFAULT_CATEGORY_ID } from '../constants/categories';
import type { Category, CategoryFilter, ValidationResult } from '../types/todo';
import {
  ALLOWED_TASK_PATTERN,
  MAX_TASK_LENGTH,
  SPECIAL_CHARS_TASK_ERROR,
  WARN_TASK_LENGTH,
  validateTaskText,
} from '../utils/validation';
import { CategorySelect } from './CategorySelect';

interface TodoFormProps {
  categories: Category[];
  activeCategoryFilter: CategoryFilter;
  onAdd: (text: string, categoryId: string) => ValidationResult;
}

export function TodoForm({
  categories,
  activeCategoryFilter,
  onAdd,
}: TodoFormProps) {
  const [text, setText] = useState('');
  const [categoryOverride, setCategoryOverride] = useState<{
    forFilter: CategoryFilter;
    categoryId: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCategoryId =
    categoryOverride && categoryOverride.forFilter === activeCategoryFilter
      ? categoryOverride.categoryId
      : activeCategoryFilter !== 'all'
        ? activeCategoryFilter
        : DEFAULT_CATEGORY_ID;

  const effectiveCategoryId = categories.some((c) => c.id === selectedCategoryId)
    ? selectedCategoryId
    : DEFAULT_CATEGORY_ID;

  const normalizedLength = text.replace(/\s+/g, ' ').trim().length;
  const showCounter = text.length >= WARN_TASK_LENGTH;
  const isOverLimit = normalizedLength > MAX_TASK_LENGTH;

  const triggerShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = onAdd(text, effectiveCategoryId);
    if (!result.valid) {
      setError(result.error);
      triggerShake();
      inputRef.current?.focus();
      return;
    }

    setText('');
    setError(null);
    inputRef.current?.focus();
  };

  const handleChange = (value: string) => {
    setText(value);
    const trimmed = value.trim();
    if (trimmed.length > 0 && !ALLOWED_TASK_PATTERN.test(trimmed)) {
      setError(SPECIAL_CHARS_TASK_ERROR);
      return;
    }
    if (error) {
      const check = validateTaskText(value);
      setError(check.valid ? null : check.error);
    }
  };

  return (
    <form
      className="todo-form"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Добавление новой задачи"
    >
      <div className={`todo-input-row ${isShaking ? 'animate-shake' : ''}`}>
        <div className="todo-input-wrap">
          <input
            ref={inputRef}
            type="text"
            className={`todo-input ${error || isOverLimit ? 'is-invalid' : ''}`}
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            onAnimationEnd={() => setIsShaking(false)}
            placeholder="Что нужно сделать?"
            aria-label="Новая задача"
            aria-invalid={Boolean(error || isOverLimit)}
            aria-describedby={error ? 'todo-form-error' : undefined}
            maxLength={MAX_TASK_LENGTH + 40}
          />
          {showCounter && (
            <span
              className={`char-counter ${isOverLimit ? 'is-over' : ''}`}
              aria-live="polite"
            >
              {normalizedLength}/{MAX_TASK_LENGTH}
            </span>
          )}
        </div>

        <div className="todo-form-controls">
          <CategorySelect
            categories={categories}
            value={effectiveCategoryId}
            onChange={(nextCategoryId) =>
              setCategoryOverride({
                forFilter: activeCategoryFilter,
                categoryId: nextCategoryId,
              })
            }
            ariaLabel="Раздел задачи"
          />

          <button type="submit" className="btn-primary add-btn">
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
            <span>Добавить</span>
          </button>
        </div>
      </div>

      {error && (
        <p id="todo-form-error" className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

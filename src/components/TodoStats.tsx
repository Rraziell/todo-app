import { FolderPlus, Trash2, X } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';
import { CUSTOM_CATEGORY_COLORS } from '../constants/categories';
import type {
  Category,
  CategoryFilter,
  FilterType,
  ValidationResult,
} from '../types/todo';
import {
  ALLOWED_CATEGORY_PATTERN,
  MAX_CATEGORY_LENGTH,
  SPECIAL_CHARS_CATEGORY_ERROR,
} from '../utils/validation';

interface TodoStatsProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  categories: Category[];
  categoryFilter: CategoryFilter;
  onCategoryFilterChange: (categoryFilter: CategoryFilter) => void;
  categoryCounts: Record<string, number>;
  onAddCategory: (name: string, color?: string) => ValidationResult;
  onDeleteCategory: (categoryId: string) => void;
  totalCount: number;
  activeCount: number;
  completedCount: number;
  progressPercent: number;
  onClearCompleted: () => void;
}

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

export function TodoStats({
  filter,
  onFilterChange,
  categories,
  categoryFilter,
  onCategoryFilterChange,
  categoryCounts,
  onAddCategory,
  onDeleteCategory,
  totalCount,
  activeCount,
  completedCount,
  progressPercent,
  onClearCompleted,
}: TodoStatsProps) {
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState(CUSTOM_CATEGORY_COLORS[0]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const categoryInputRef = useRef<HTMLInputElement>(null);

  const getCountForFilter = (value: FilterType): number => {
    switch (value) {
      case 'active':
        return activeCount;
      case 'completed':
        return completedCount;
      default:
        return totalCount;
    }
  };

  const openAddCategory = () => {
    setIsAddingCategory(true);
    setCategoryError(null);
    requestAnimationFrame(() => {
      categoryInputRef.current?.focus();
    });
  };

  const closeAddCategory = () => {
    setIsAddingCategory(false);
    setCategoryName('');
    setCategoryError(null);
  };

  const handleCategorySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onAddCategory(categoryName, selectedColor);
    if (!result.valid) {
      setCategoryError(result.error);
      categoryInputRef.current?.focus();
      return;
    }
    closeAddCategory();
  };

  return (
    <aside className="stats-panel" aria-label="Статистика, разделы и фильтры">
      <div className="progress-card">
        <div className="progress-header">
          <span className="progress-label">Прогресс</span>
          <span className="progress-value">{progressPercent}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Процент выполненных задач"
        >
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="progress-summary">
          {totalCount === 0
            ? 'Нет задач в выбранном разделе'
            : `Осталось: ${activeCount} из ${totalCount}`}
        </p>
      </div>

      <div className="filter-group" role="tablist" aria-label="Фильтр задач">
        {FILTER_OPTIONS.map((option) => {
          const isActive = filter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`filter-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => onFilterChange(option.value)}
            >
              <span>{option.label}</span>
              <span className="filter-badge">
                {getCountForFilter(option.value)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="categories-section">
        <div className="categories-header">
          <span className="categories-title">Разделы</span>
          {!isAddingCategory && (
            <button
              type="button"
              className="add-category-trigger"
              onClick={openAddCategory}
            >
              <FolderPlus size={14} aria-hidden="true" />
              <span>Создать</span>
            </button>
          )}
        </div>

        <div
          className="category-chips"
          role="tablist"
          aria-label="Фильтр по разделам"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'all'}
            className={`category-chip ${categoryFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => onCategoryFilterChange('all')}
          >
            <span>Все</span>
            <span className="category-chip-count">{categoryCounts.all ?? 0}</span>
          </button>

          {categories.map((category) => {
            const isSelected = categoryFilter === category.id;
            const count = categoryCounts[category.id] ?? 0;

            return (
              <div
                key={category.id}
                className={`category-chip-wrap ${isSelected ? 'is-active' : ''}`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`category-chip ${isSelected ? 'is-active' : ''}`}
                  onClick={() => onCategoryFilterChange(category.id)}
                >
                  <span
                    className="category-dot"
                    style={{ backgroundColor: category.color }}
                    aria-hidden="true"
                  />
                  <span className="category-chip-name">{category.name}</span>
                  <span className="category-chip-count">{count}</span>
                </button>

                {category.isCustom && (
                  <button
                    type="button"
                    className="category-delete-btn"
                    onClick={() => onDeleteCategory(category.id)}
                    aria-label={`Удалить раздел «${category.name}»`}
                    title="Удалить раздел"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {isAddingCategory && (
          <form
            className="category-form"
            onSubmit={handleCategorySubmit}
            noValidate
          >
            <input
              ref={categoryInputRef}
              type="text"
              className={`category-input ${categoryError ? 'is-invalid' : ''}`}
              value={categoryName}
              onChange={(e) => {
                const nextValue = e.target.value;
                setCategoryName(nextValue);
                const trimmed = nextValue.trim();
                if (
                  trimmed.length > 0 &&
                  !ALLOWED_CATEGORY_PATTERN.test(trimmed)
                ) {
                  setCategoryError(SPECIAL_CHARS_CATEGORY_ERROR);
                } else if (categoryError) {
                  setCategoryError(null);
                }
              }}
              placeholder="Название раздела..."
              aria-label="Название нового раздела"
              aria-invalid={Boolean(categoryError)}
              maxLength={MAX_CATEGORY_LENGTH + 10}
            />

            <div className="color-picker" aria-label="Цвет раздела">
              {CUSTOM_CATEGORY_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-swatch ${selectedColor === color ? 'is-selected' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Выбрать цвет ${color}`}
                  aria-pressed={selectedColor === color}
                />
              ))}
            </div>

            {categoryError && (
              <p className="form-error" role="alert">
                {categoryError}
              </p>
            )}

            <div className="category-form-actions">
              <button type="submit" className="btn-primary category-save-btn">
                Сохранить
              </button>
              <button
                type="button"
                className="btn-ghost category-cancel-btn"
                onClick={closeAddCategory}
              >
                Отмена
              </button>
            </div>
          </form>
        )}
      </div>

      {completedCount > 0 && (
        <button
          type="button"
          className="clear-completed-btn"
          onClick={onClearCompleted}
        >
          <Trash2 size={15} aria-hidden="true" />
          <span>Очистить выполненные ({completedCount})</span>
        </button>
      )}
    </aside>
  );
}

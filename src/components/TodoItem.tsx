import { Check, Pencil, Trash2, X } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { Category, Todo, ValidationResult } from '../types/todo';
import {
  ALLOWED_TASK_PATTERN,
  MAX_TASK_LENGTH,
  SPECIAL_CHARS_TASK_ERROR,
} from '../utils/validation';
import { CategorySelect } from './CategorySelect';

interface TodoItemProps {
  todo: Todo;
  category?: Category;
  categories: Category[];
  onToggle: (id: string) => void;
  onUpdate: (id: string, text: string, categoryId?: string) => ValidationResult;
  onDelete: (id: string) => void;
}

const EXIT_ANIMATION_MS = 180;

export function TodoItem({
  todo,
  category,
  categories,
  onToggle,
  onUpdate,
  onDelete,
}: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [editCategoryId, setEditCategoryId] = useState(todo.categoryId);
  const [editError, setEditError] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const editInputRef = useRef<HTMLInputElement>(null);
  const removeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    return () => {
      if (removeTimerRef.current !== null) {
        window.clearTimeout(removeTimerRef.current);
      }
    };
  }, []);

  const startEditing = () => {
    setEditText(todo.text);
    setEditCategoryId(todo.categoryId);
    setEditError(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setEditText(todo.text);
    setEditCategoryId(todo.categoryId);
    setEditError(null);
    setIsEditing(false);
  };

  const commitEdit = () => {
    const result = onUpdate(todo.id, editText, editCategoryId);
    if (!result.valid) {
      setEditError(result.error);
      editInputRef.current?.focus();
      return;
    }

    setEditError(null);
    setIsEditing(false);
  };

  const handleEditKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitEdit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  };

  const handleDelete = () => {
    if (isRemoving) return;
    setIsRemoving(true);
    removeTimerRef.current = window.setTimeout(() => {
      onDelete(todo.id);
    }, EXIT_ANIMATION_MS);
  };

  return (
    <li
      className={`todo-item ${todo.completed ? 'is-completed' : ''} ${
        isRemoving ? 'is-removing' : ''
      }`}
    >
      <div className="todo-item-main">
        <button
          type="button"
          role="checkbox"
          aria-checked={todo.completed}
          aria-label={
            todo.completed
              ? `Отметить задачу «${todo.text}» как невыполненную`
              : `Отметить задачу «${todo.text}» как выполненную`
          }
          className={`todo-checkbox ${todo.completed ? 'is-checked' : ''}`}
          onClick={() => onToggle(todo.id)}
          disabled={isEditing}
        >
          <Check
            size={14}
            strokeWidth={3}
            className="todo-checkbox-icon"
            aria-hidden="true"
          />
        </button>

        {isEditing ? (
          <div className="todo-edit-wrap">
            <div className="todo-edit-fields">
              <input
                ref={editInputRef}
                type="text"
                className={`todo-edit-input ${editError ? 'is-invalid' : ''}`}
                value={editText}
                onChange={(e) => {
                  const nextValue = e.target.value;
                  setEditText(nextValue);
                  const trimmed = nextValue.trim();
                  if (trimmed.length > 0 && !ALLOWED_TASK_PATTERN.test(trimmed)) {
                    setEditError(SPECIAL_CHARS_TASK_ERROR);
                  } else if (editError) {
                    setEditError(null);
                  }
                }}
                onKeyDown={handleEditKeyDown}
                aria-label="Редактировать текст задачи"
                aria-invalid={Boolean(editError)}
                maxLength={MAX_TASK_LENGTH + 40}
              />
              <CategorySelect
                categories={categories}
                value={editCategoryId}
                onChange={setEditCategoryId}
                ariaLabel="Раздел при редактировании"
                size="sm"
              />
            </div>
            {editError && (
              <p className="edit-error" role="alert">
                {editError}
              </p>
            )}
          </div>
        ) : (
          <div className="todo-content">
            <span
              className="todo-text"
              onDoubleClick={startEditing}
              title="Двойной клик для редактирования"
            >
              {todo.text}
            </span>
            {category && (
              <span className="todo-category-badge">
                <span
                  className="category-dot"
                  style={{ backgroundColor: category.color }}
                  aria-hidden="true"
                />
                <span>{category.name}</span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="todo-actions">
        {isEditing ? (
          <>
            <button
              type="button"
              className="icon-btn action-save"
              onClick={commitEdit}
              aria-label="Сохранить изменения"
              title="Сохранить"
            >
              <Check size={16} />
            </button>
            <button
              type="button"
              className="icon-btn action-cancel"
              onClick={cancelEditing}
              aria-label="Отменить редактирование"
              title="Отмена"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="icon-btn action-edit"
              onClick={startEditing}
              aria-label={`Редактировать задачу «${todo.text}»`}
              title="Редактировать"
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="icon-btn action-delete"
              onClick={handleDelete}
              aria-label={`Удалить задачу «${todo.text}»`}
              title="Удалить"
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
    </li>
  );
}

import { ClipboardList, Sparkles } from 'lucide-react';
import { DEFAULT_CATEGORY_ID } from '../constants/categories';
import type { Category, FilterType, Todo, ValidationResult } from '../types/todo';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  totalCount: number;
  filter: FilterType;
  categories: Category[];
  categoriesMap: Map<string, Category>;
  onToggle: (id: string) => void;
  onUpdate: (id: string, text: string, categoryId?: string) => ValidationResult;
  onDelete: (id: string) => void;
}

export function TodoList({
  todos,
  totalCount,
  filter,
  categories,
  categoriesMap,
  onToggle,
  onUpdate,
  onDelete,
}: TodoListProps) {
  if (todos.length === 0) {
    const isCompletelyEmpty = totalCount === 0;
    const emptyTitle = isCompletelyEmpty
      ? 'На этот день задач нет'
      : filter === 'active'
        ? 'Нет активных задач'
        : 'Нет выполненных задач';
    const emptyDescription = isCompletelyEmpty
      ? 'Добавьте задачу выше или выберите другой день — всё сохранится в браузере.'
      : filter === 'active'
        ? 'Отличная работа! Все задачи выполнены.'
        : 'Отметьте выполненные задачи, и они появятся здесь.';

    return (
      <div className="empty-state" role="status">
        <div className="empty-icon" aria-hidden="true">
          {isCompletelyEmpty ? (
            <ClipboardList size={30} strokeWidth={1.75} />
          ) : (
            <Sparkles size={30} strokeWidth={1.75} />
          )}
        </div>
        <h2 className="empty-title">{emptyTitle}</h2>
        <p className="empty-description">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <ul className="todo-list" aria-label="Список задач">
      {todos.map((todo) => {
        const category =
          categoriesMap.get(todo.categoryId) ??
          categoriesMap.get(DEFAULT_CATEGORY_ID);
        return (
          <TodoItem
            key={todo.id}
            todo={todo}
            category={category}
            categories={categories}
            onToggle={onToggle}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        );
      })}
    </ul>
  );
}

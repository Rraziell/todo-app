import { Check, ChevronDown } from 'lucide-react';
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import type { Category } from '../types/todo';

interface CategorySelectProps {
  categories: Category[];
  value: string;
  onChange: (categoryId: string) => void;
  ariaLabel: string;
  size?: 'md' | 'sm';
}

export function CategorySelect({
  categories,
  value,
  onChange,
  ariaLabel,
  size = 'md',
}: CategorySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedCategory =
    categories.find((category) => category.id === value) ?? categories[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (categoryId: string) => {
    onChange(categoryId);
    setIsOpen(false);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      const currentIndex = categories.findIndex((c) => c.id === value);
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      const nextIndex =
        (currentIndex + delta + categories.length) % categories.length;
      onChange(categories[nextIndex].id);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`custom-select ${size === 'sm' ? 'is-sm' : ''} ${
        isOpen ? 'is-open' : ''
      }`}
    >
      <button
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className="custom-select-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="custom-select-value">
          {selectedCategory && (
            <span
              className="category-dot"
              style={{ backgroundColor: selectedCategory.color }}
              aria-hidden="true"
            />
          )}
          <span className="custom-select-label">
            {selectedCategory?.name ?? 'Раздел'}
          </span>
        </span>
        <ChevronDown
          size={size === 'sm' ? 15 : 16}
          className="custom-select-chevron"
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="custom-select-menu"
        >
          {categories.map((category) => {
            const isSelected = category.id === selectedCategory?.id;
            return (
              <li
                key={category.id}
                role="option"
                aria-selected={isSelected}
                className={`custom-select-option ${
                  isSelected ? 'is-selected' : ''
                }`}
                onClick={() => handleSelect(category.id)}
              >
                <span className="custom-select-option-main">
                  <span
                    className="category-dot"
                    style={{ backgroundColor: category.color }}
                    aria-hidden="true"
                  />
                  <span>{category.name}</span>
                </span>
                {isSelected && (
                  <Check
                    size={15}
                    className="custom-select-check"
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

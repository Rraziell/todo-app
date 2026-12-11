import { Sparkles, X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import type { ValidationResult } from '../types/todo';
import {
  ALLOWED_USER_NAME_PATTERN,
  MAX_USER_NAME_LENGTH,
  SPECIAL_CHARS_USER_NAME_ERROR,
  validateUserName,
} from '../utils/validation';

interface WelcomeModalProps {
  isOpen: boolean;
  initialName: string | null;
  canDismiss: boolean;
  onSave: (name: string) => ValidationResult;
  onClose?: () => void;
}

export function WelcomeModal({
  isOpen,
  initialName,
  canDismiss,
  onSave,
  onClose,
}: WelcomeModalProps) {
  const [name, setName] = useState(initialName ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const triggerShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
  };

  const handleChange = (value: string) => {
    setName(value);
    const trimmed = value.trim();
    if (trimmed.length > 0 && !ALLOWED_USER_NAME_PATTERN.test(trimmed)) {
      setError(SPECIAL_CHARS_USER_NAME_ERROR);
      return;
    }
    if (error) {
      const check = validateUserName(value);
      setError(check.valid ? null : check.error);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onSave(name);
    if (!result.valid) {
      setError(result.error);
      triggerShake();
      inputRef.current?.focus();
      return;
    }
    setError(null);
    onClose?.();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
    >
      <div
        className={`modal-card ${isShaking ? 'animate-shake' : ''}`}
        onAnimationEnd={() => setIsShaking(false)}
      >
        {canDismiss && onClose && (
          <button
            type="button"
            className="icon-btn modal-close-btn"
            onClick={onClose}
            aria-label="Закрыть окно"
          >
            <X size={16} />
          </button>
        )}

        <div className="modal-icon" aria-hidden="true">
          <Sparkles size={24} strokeWidth={2} />
        </div>

        <h2 id="welcome-modal-title" className="modal-title">
          {canDismiss ? 'Изменить имя' : 'Добро пожаловать!'}
        </h2>
        <p className="modal-description">
          {canDismiss
            ? 'Укажите имя, которое будет отображаться в вашем списке дел.'
            : 'Как к вам обращаться? Введите ваше имя, чтобы персонализировать список дел.'}
        </p>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <input
            ref={inputRef}
            type="text"
            className={`todo-input ${error ? 'is-invalid' : ''}`}
            value={name}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Например: Александр"
            aria-label="Ваше имя"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'welcome-name-error' : undefined}
            maxLength={MAX_USER_NAME_LENGTH + 10}
          />

          {error && (
            <p id="welcome-name-error" className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            {canDismiss && onClose && (
              <button type="button" className="btn-ghost" onClick={onClose}>
                Отмена
              </button>
            )}
            <button type="submit" className="btn-primary modal-submit-btn">
              {canDismiss ? 'Сохранить' : 'Продолжить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

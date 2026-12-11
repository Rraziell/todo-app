import type { Category, ValidationResult } from '../types/todo';

export const MIN_TASK_LENGTH = 1;
export const MAX_TASK_LENGTH = 160;
export const WARN_TASK_LENGTH = 120;
export const MAX_CATEGORY_LENGTH = 24;
export const MIN_USER_NAME_LENGTH = 2;
export const MAX_USER_NAME_LENGTH = 30;

export const ALLOWED_TASK_PATTERN = /^[\p{L}\p{N}\s.,!?:;\-—()"'«»№]+$/u;
export const ALLOWED_CATEGORY_PATTERN = /^[\p{L}\p{N}\s-]+$/u;
export const ALLOWED_USER_NAME_PATTERN = /^[\p{L}\s-]+$/u;

export const SPECIAL_CHARS_TASK_ERROR =
  'Спецсимволы запрещены (разрешены буквы, цифры и базовая пунктуация)';
export const SPECIAL_CHARS_CATEGORY_ERROR =
  'Спецсимволы запрещены (разрешены буквы, цифры, пробел и дефис)';
export const SPECIAL_CHARS_USER_NAME_ERROR =
  'Спецсимволы и цифры запрещены (разрешены буквы, пробел и дефис)';

/**
 * Normalizes and validates task text entered by the user.
 */
export function validateTaskText(raw: string): ValidationResult {
  const normalized = raw.replace(/\s+/g, ' ').trim();

  if (normalized.length < MIN_TASK_LENGTH) {
    return {
      valid: false,
      trimmed: '',
      error: 'Введите текст задачи — пустую задачу добавить нельзя',
    };
  }

  if (!ALLOWED_TASK_PATTERN.test(normalized)) {
    return {
      valid: false,
      trimmed: normalized,
      error: SPECIAL_CHARS_TASK_ERROR,
    };
  }

  if (normalized.length > MAX_TASK_LENGTH) {
    return {
      valid: false,
      trimmed: normalized,
      error: `Максимум ${MAX_TASK_LENGTH} символов (сейчас ${normalized.length})`,
    };
  }

  return {
    valid: true,
    trimmed: normalized,
    error: null,
  };
}

/**
 * Normalizes and validates a custom category name.
 */
export function validateCategoryName(
  raw: string,
  existingCategories: Category[],
): ValidationResult {
  const normalized = raw.replace(/\s+/g, ' ').trim();

  if (normalized.length < 1) {
    return {
      valid: false,
      trimmed: '',
      error: 'Введите название раздела',
    };
  }

  if (!ALLOWED_CATEGORY_PATTERN.test(normalized)) {
    return {
      valid: false,
      trimmed: normalized,
      error: SPECIAL_CHARS_CATEGORY_ERROR,
    };
  }

  if (normalized.length > MAX_CATEGORY_LENGTH) {
    return {
      valid: false,
      trimmed: normalized,
      error: `Максимум ${MAX_CATEGORY_LENGTH} символа`,
    };
  }

  const isDuplicate = existingCategories.some(
    (category) => category.name.toLowerCase() === normalized.toLowerCase(),
  );

  if (isDuplicate) {
    return {
      valid: false,
      trimmed: normalized,
      error: 'Такой раздел уже существует',
    };
  }

  return {
    valid: true,
    trimmed: normalized,
    error: null,
  };
}

/**
 * Normalizes and validates a user's display name.
 */
export function validateUserName(raw: string): ValidationResult {
  const normalized = raw.replace(/\s+/g, ' ').trim();

  if (normalized.length === 0) {
    return {
      valid: false,
      trimmed: '',
      error: 'Введите ваше имя',
    };
  }

  if (!ALLOWED_USER_NAME_PATTERN.test(normalized)) {
    return {
      valid: false,
      trimmed: normalized,
      error: SPECIAL_CHARS_USER_NAME_ERROR,
    };
  }

  if (normalized.length < MIN_USER_NAME_LENGTH) {
    return {
      valid: false,
      trimmed: normalized,
      error: `Имя должно содержать минимум ${MIN_USER_NAME_LENGTH} символа`,
    };
  }

  if (normalized.length > MAX_USER_NAME_LENGTH) {
    return {
      valid: false,
      trimmed: normalized,
      error: `Максимум ${MAX_USER_NAME_LENGTH} символов`,
    };
  }

  return {
    valid: true,
    trimmed: normalized,
    error: null,
  };
}

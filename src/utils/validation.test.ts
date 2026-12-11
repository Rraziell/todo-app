import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIES } from '../constants/categories';
import {
  MAX_CATEGORY_LENGTH,
  MAX_TASK_LENGTH,
  MAX_USER_NAME_LENGTH,
  SPECIAL_CHARS_CATEGORY_ERROR,
  SPECIAL_CHARS_TASK_ERROR,
  SPECIAL_CHARS_USER_NAME_ERROR,
  validateCategoryName,
  validateTaskText,
  validateUserName,
} from './validation';

describe('validateTaskText', () => {
  it('rejects empty and whitespace-only strings', () => {
    expect(validateTaskText('')).toEqual({
      valid: false,
      trimmed: '',
      error: 'Введите текст задачи — пустую задачу добавить нельзя',
    });

    expect(validateTaskText('    \t\n  ')).toEqual({
      valid: false,
      trimmed: '',
      error: 'Введите текст задачи — пустую задачу добавить нельзя',
    });
  });

  it('trims and normalizes internal whitespace', () => {
    const result = validateTaskText('   Купить   молоко   и   хлеб   ');
    expect(result).toEqual({
      valid: true,
      trimmed: 'Купить молоко и хлеб',
      error: null,
    });
  });

  it('allows exact max length and rejects strings exceeding max length', () => {
    const exact = 'a'.repeat(MAX_TASK_LENGTH);
    expect(validateTaskText(exact).valid).toBe(true);

    const tooLong = 'a'.repeat(MAX_TASK_LENGTH + 1);
    const res = validateTaskText(tooLong);
    expect(res.valid).toBe(false);
    expect(res.error).toContain(`Максимум ${MAX_TASK_LENGTH} символов`);
  });

  it('rejects disallowed special characters while allowing basic punctuation', () => {
    expect(validateTaskText('Купить молоко, хлеб — срочно! (2 шт.)').valid).toBe(
      true,
    );

    const withSpecial = validateTaskText('Задача <script>@#$');
    expect(withSpecial.valid).toBe(false);
    expect(withSpecial.error).toBe(SPECIAL_CHARS_TASK_ERROR);
  });
});

describe('validateCategoryName', () => {
  it('rejects empty, overly long, and duplicate category names', () => {
    expect(validateCategoryName('   ', DEFAULT_CATEGORIES).valid).toBe(false);

    const tooLong = 'к'.repeat(MAX_CATEGORY_LENGTH + 1);
    expect(validateCategoryName(tooLong, DEFAULT_CATEGORIES).valid).toBe(false);

    const duplicate = validateCategoryName('  работа ', DEFAULT_CATEGORIES);
    expect(duplicate).toEqual({
      valid: false,
      trimmed: 'работа',
      error: 'Такой раздел уже существует',
    });

    const special = validateCategoryName('Учёба!@#', DEFAULT_CATEGORIES);
    expect(special).toEqual({
      valid: false,
      trimmed: 'Учёба!@#',
      error: SPECIAL_CHARS_CATEGORY_ERROR,
    });
  });

  it('accepts valid unique category names', () => {
    expect(validateCategoryName('  Учёба  ', DEFAULT_CATEGORIES)).toEqual({
      valid: true,
      trimmed: 'Учёба',
      error: null,
    });
  });
});

describe('validateUserName', () => {
  it('rejects empty, short, overly long, and special-character names', () => {
    expect(validateUserName('   ').valid).toBe(false);
    expect(validateUserName('А').valid).toBe(false);
    expect(validateUserName('А'.repeat(MAX_USER_NAME_LENGTH + 1)).valid).toBe(
      false,
    );

    const withSpecial = validateUserName('Иван@123!');
    expect(withSpecial.valid).toBe(false);
    expect(withSpecial.error).toBe(SPECIAL_CHARS_USER_NAME_ERROR);
  });

  it('accepts valid names with letters, spaces, and hyphens', () => {
    expect(validateUserName('  Анна-Мария  ')).toEqual({
      valid: true,
      trimmed: 'Анна-Мария',
      error: null,
    });
  });
});

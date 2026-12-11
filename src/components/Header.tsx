import { CheckSquare, Moon, Sun, UserPen } from 'lucide-react';
import { useState } from 'react';
import type { Theme } from '../types/todo';

interface HeaderProps {
  theme: Theme;
  userName: string | null;
  onToggleTheme: () => void;
  onEditUserName: () => void;
}

export function Header({
  theme,
  userName,
  onToggleTheme,
  onEditUserName,
}: HeaderProps) {
  const [formattedDate] = useState(() =>
    new Intl.DateTimeFormat('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date()),
  );

  return (
    <header className="app-header">
      <div className="app-brand">
        <div className="app-logo" aria-hidden="true">
          <CheckSquare size={22} strokeWidth={2.25} />
        </div>
        <div>
          <h1 className="app-title">
            {userName ? `Список дел — ${userName}` : 'Список дел'}
          </h1>
          <p className="app-subtitle">{formattedDate}</p>
        </div>
      </div>

      <div className="header-actions">
        {userName && (
          <button
            type="button"
            className="icon-btn"
            onClick={onEditUserName}
            aria-label="Изменить имя"
            title="Изменить имя"
          >
            <UserPen size={18} />
          </button>
        )}

        <button
          type="button"
          className="icon-btn theme-toggle"
          onClick={onToggleTheme}
          aria-label={
            theme === 'light'
              ? 'Включить тёмную тему'
              : 'Включить светлую тему'
          }
          title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </div>
    </header>
  );
}

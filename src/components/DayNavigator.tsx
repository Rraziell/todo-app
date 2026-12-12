import { CalendarArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, formatDayLabel, isValidDateKey } from '../utils/dates';

interface DayNavigatorProps {
  date: string;
  today: string;
  overdueCount: number;
  onChange: (date: string) => void;
  onMoveOverdue: () => void;
}

export function DayNavigator({
  date,
  today,
  overdueCount,
  onChange,
  onMoveOverdue,
}: DayNavigatorProps) {
  const { title, subtitle } = formatDayLabel(date, today);
  const isToday = date === today;

  return (
    <section className="day-nav" aria-label="Выбор дня">
      <div className="day-nav-main">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(addDays(date, -1))}
          aria-label="Предыдущий день"
          title="Предыдущий день"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="day-nav-title" aria-live="polite">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(addDays(date, 1))}
          aria-label="Следующий день"
          title="Следующий день"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="day-nav-extra">
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onChange(today)}
          disabled={isToday}
        >
          Сегодня
        </button>
        <input
          type="date"
          className="day-picker-input"
          value={date}
          onChange={(event) => {
            if (isValidDateKey(event.target.value)) {
              onChange(event.target.value);
            }
          }}
          aria-label="Выбрать дату"
        />
      </div>

      {isToday && overdueCount > 0 && (
        <div className="overdue-banner" role="status">
          <span>Не выполнено с прошлых дней: {overdueCount}</span>
          <button type="button" onClick={onMoveOverdue}>
            <CalendarArrowDown size={15} aria-hidden="true" />
            Перенести на сегодня
          </button>
        </div>
      )}
    </section>
  );
}

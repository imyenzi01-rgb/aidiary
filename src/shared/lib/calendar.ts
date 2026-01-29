import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
} from 'date-fns';

export interface CalendarDate {
  date: Date;
  dateString: string; // YYYY-MM-DD format
  isCurrentMonth: boolean;
  isToday: boolean;
}

/**
 * Generate calendar dates for a given month
 * Returns a 2D array (weeks x days)
 */
export function generateMonthDates(year: number, month: number): CalendarDate[][] {
  const referenceDate = new Date(year, month - 1, 1);
  const monthStart = startOfMonth(referenceDate);
  const monthEnd = endOfMonth(referenceDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 }); // Sunday
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const allDates = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const today = new Date();
  const todayString = format(today, 'yyyy-MM-dd');

  const dates: CalendarDate[] = allDates.map((date) => ({
    date,
    dateString: format(date, 'yyyy-MM-dd'),
    isCurrentMonth: isSameMonth(date, referenceDate),
    isToday: format(date, 'yyyy-MM-dd') === todayString,
  }));

  // Split into weeks (7 days per week)
  const weeks: CalendarDate[][] = [];
  for (let i = 0; i < dates.length; i += 7) {
    weeks.push(dates.slice(i, i + 7));
  }

  return weeks;
}

/**
 * Get weekday labels (Korean)
 */
export const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

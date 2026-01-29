'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { generateMonthDates, WEEKDAY_LABELS } from '@/shared/lib/calendar';
import { useDiariesByMonthQuery } from '@/entities/diary';
import { DateCell } from './DateCell';

/**
 * Calendar grid widget showing monthly diary entries
 */
export function CalendarGrid() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-12

  const { data: diaries = [], isLoading } = useDiariesByMonthQuery(year, month);
  const weeks = generateMonthDates(year, month);

  // Create diary lookup map by date
  const diaryMap = new Map(diaries.map((d) => [d.diary_date, d]));

  const goToPreviousMonth = () => {
    if (month === 1) {
      setYear(year - 1);
      setMonth(12);
    } else {
      setMonth(month - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 12) {
      setYear(year + 1);
      setMonth(1);
    } else {
      setMonth(month + 1);
    }
  };

  const monthName = `${year}년 ${month}월`;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header with month navigation */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={goToPreviousMonth}
          aria-label="이전 달"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        <h2 className="text-2xl font-bold">{monthName}</h2>

        <Button
          variant="ghost"
          size="icon"
          onClick={goToNextMonth}
          aria-label="다음 달"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {WEEKDAY_LABELS.map((day, index) => (
          <div
            key={index}
            className="text-center text-sm font-semibold text-muted-foreground py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      {isLoading ? (
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square bg-muted animate-pulse rounded-lg"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 gap-2">
              {week.map((calendarDate) => (
                <DateCell
                  key={calendarDate.dateString}
                  calendarDate={calendarDate}
                  diary={diaryMap.get(calendarDate.dateString)}
                />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

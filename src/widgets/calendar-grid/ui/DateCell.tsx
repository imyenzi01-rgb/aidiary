'use client';

import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { cn } from '@/shared/lib/utils';
import type { CalendarDate } from '@/shared/lib/calendar';
import type { Diary } from '@/entities/diary';
import { useSessionStore } from '@/entities/chat-session';

interface DateCellProps {
  calendarDate: CalendarDate;
  diary: Diary | undefined;
  onClick?: () => void;
}

/**
 * Individual date cell in calendar grid
 * Shows diary thumbnail if available
 * Click to write/view diary for that date
 */
export function DateCell({ calendarDate, diary, onClick }: DateCellProps) {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);
  const { date, isCurrentMonth, isToday, dateString } = calendarDate;
  const dayNumber = format(date, 'd');

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (diary) {
      // If diary exists, navigate to detail page
      router.push(`/diary?date=${dateString}`);
    } else {
      // If no diary, navigate to chat to create new diary
      setSession('', dateString); // Empty session ID, will be created in chat page
      router.push('/chat');
    }
  };

  return (
    <div
      className={cn(
        'aspect-square p-2 rounded-lg transition-all cursor-pointer',
        'hover:scale-105 hover:shadow-md',
        !isCurrentMonth && 'opacity-30',
        isToday && 'ring-2 ring-primary'
      )}
      onClick={handleClick}
    >
      {diary ? (
        <div className="relative w-full h-full rounded-lg overflow-hidden">
          {diary.image_url ? (
            <img
              src={diary.image_url}
              alt={`${dayNumber}일 일기`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary/60">
                {dayNumber}
              </span>
            </div>
          )}
          <div className="absolute top-1 left-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded">
            {dayNumber}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'w-full h-full flex items-center justify-center',
            'bg-card hover:bg-accent/50',
            'rounded-lg'
          )}
        >
          <span
            className={cn(
              'text-lg',
              isToday && 'font-bold text-primary',
              !isCurrentMonth && 'text-muted-foreground'
            )}
          >
            {dayNumber}
          </span>
        </div>
      )}
    </div>
  );
}

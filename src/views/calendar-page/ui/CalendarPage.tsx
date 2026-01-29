'use client';

import { CalendarGrid } from '@/widgets/calendar-grid';
import { CreateDiaryButton } from '@/features/create-session';

/**
 * Calendar dashboard page
 * Shows monthly diary entries in a grid
 */
export function CalendarPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-2">내 일기</h1>
          <p className="text-muted-foreground">
            AI와 대화하며 쓰는 하루의 기록
          </p>
        </div>

        {/* Calendar */}
        <CalendarGrid />

        {/* Floating action button */}
        <div className="fixed bottom-8 right-8 z-50">
          <CreateDiaryButton />
        </div>
      </div>
    </div>
  );
}

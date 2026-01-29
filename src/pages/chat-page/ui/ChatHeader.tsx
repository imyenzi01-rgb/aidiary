'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format, parse } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Button } from '@/shared/ui/button';

interface ChatHeaderProps {
  onEndChat: () => void;
  isEnding?: boolean;
  diaryDate?: string; // YYYY-MM-DD format
}

/**
 * Chat page header with back button and end chat button
 */
export function ChatHeader({ onEndChat, isEnding, diaryDate }: ChatHeaderProps) {
  const router = useRouter();

  // Format date for display
  const displayDate = diaryDate
    ? format(parse(diaryDate, 'yyyy-MM-dd', new Date()), 'M월 d일 (eee)', {
        locale: ko,
      })
    : '오늘';

  return (
    <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push('/')}
          aria-label="뒤로가기"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <h1 className="text-lg font-semibold">{displayDate}의 일기</h1>

        <Button
          onClick={onEndChat}
          disabled={isEnding}
          variant="default"
          size="sm"
        >
          {isEnding ? '처리 중...' : '대화 종료'}
        </Button>
      </div>
    </div>
  );
}

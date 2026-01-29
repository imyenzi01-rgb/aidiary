'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { format, parse } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { getDiaryByDate } from '@/entities/diary/api/diaryApi';
import type { Diary } from '@/entities/diary/model/types';
import { useToast } from '@/hooks/use-toast';

/**
 * Diary detail page
 * Shows existing diary with text and image
 */
export function DiaryDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const date = searchParams.get('date');

  const [diary, setDiary] = useState<Diary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!date) {
      toast({
        title: '오류',
        description: '날짜 정보가 없어요',
        variant: 'destructive',
      });
      router.push('/');
      return;
    }

    const fetchDiary = async () => {
      try {
        setLoading(true);
        const data = await getDiaryByDate(date);

        if (!data) {
          toast({
            title: '일기를 찾을 수 없어요',
            description: '해당 날짜의 일기가 없습니다',
            variant: 'destructive',
          });
          router.push('/');
          return;
        }

        setDiary(data);
      } catch (error) {
        console.error('Failed to fetch diary:', error);
        toast({
          title: '오류',
          description: '일기를 불러오는데 실패했어요',
          variant: 'destructive',
        });
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    fetchDiary();
  }, [date, router, toast]);

  // Format date for display
  const displayDate = date
    ? format(parse(date, 'yyyy-MM-dd', new Date()), 'yyyy년 M월 d일 (eee)', {
        locale: ko,
      })
    : '';

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">일기를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!diary) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/')}
            aria-label="뒤로가기"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="ml-4 text-lg font-semibold">{displayDate}의 일기</h1>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto overflow-hidden">
          {/* Image */}
          {diary.image_url && (
            <div className="aspect-video w-full overflow-hidden bg-muted">
              <img
                src={diary.image_url}
                alt={`${displayDate} 일기 이미지`}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Diary Text */}
          <div className="p-8">
            <div className="prose prose-lg max-w-none">
              <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                {diary.diary_text}
              </p>
            </div>

            {/* Date info */}
            <div className="mt-8 pt-6 border-t text-sm text-muted-foreground">
              작성일: {displayDate}
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="max-w-4xl mx-auto mt-6 flex justify-center">
          <Button
            onClick={() => router.push('/')}
            variant="outline"
            size="lg"
          >
            캘린더로 돌아가기
          </Button>
        </div>
      </div>
    </div>
  );
}

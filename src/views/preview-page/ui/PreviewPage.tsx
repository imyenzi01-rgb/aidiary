'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { Card } from '@/shared/ui/card';
import { useSaveDiary } from '@/features/save-diary';
import { useSessionStore } from '@/entities/chat-session';
import { useToast } from '@/hooks/use-toast';

/**
 * Preview page for diary and image
 * Allows editing diary text before saving
 */
export function PreviewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const diaryDate = useSessionStore((state) => state.diaryDate);

  const sessionId = searchParams.get('sessionId');
  const initialDiaryText = searchParams.get('diaryText');
  const imageUrl = searchParams.get('imageUrl');

  const [diaryText, setDiaryText] = useState(initialDiaryText || '');

  const { mutate: saveDiary, isPending: isSaving } = useSaveDiary();

  // Redirect if missing required data
  useEffect(() => {
    if (!sessionId || !initialDiaryText || !imageUrl) {
      toast({
        title: '오류',
        description: '일기 데이터가 없어요',
        variant: 'destructive',
      });
      router.push('/');
    }
  }, [sessionId, initialDiaryText, imageUrl, router, toast]);

  const handleSave = () => {
    if (!sessionId || !diaryDate) {
      toast({
        title: '오류',
        description: '세션 정보가 없어요',
        variant: 'destructive',
      });
      return;
    }

    saveDiary(
      {
        sessionId,
        diaryDate,
        diaryText: diaryText.trim(),
        imageUrl,
      },
      {
        onSuccess: () => {
          toast({
            title: '저장 완료',
            description: '일기가 저장되었어요 ✨',
          });
        },
        onError: (error) => {
          toast({
            title: '저장 실패',
            description:
              error instanceof Error ? error.message : '일기 저장에 실패했어요',
            variant: 'destructive',
          });
        },
      }
    );
  };

  if (!sessionId || !initialDiaryText || !imageUrl) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/chat')}
            aria-label="뒤로가기"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <h1 className="text-2xl font-bold">일기 미리보기</h1>

          <Button onClick={handleSave} disabled={isSaving} size="lg">
            {isSaving ? '저장 중...' : '저장하기'}
          </Button>
        </div>

        <Card className="overflow-hidden">
          {/* Image */}
          <div className="relative w-full aspect-video">
            <img
              src={imageUrl}
              alt="일기 이미지"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Diary text editor */}
          <div className="p-6">
            <label className="block text-sm font-semibold mb-2">
              일기 내용
            </label>
            <Textarea
              value={diaryText}
              onChange={(e) => setDiaryText(e.target.value)}
              className="min-h-[300px] resize-none text-base leading-relaxed"
              placeholder="일기 내용을 수정할 수 있어요..."
            />
            <p className="text-xs text-muted-foreground mt-2">
              {diaryText.length}자
            </p>
          </div>
        </Card>

        {/* Action buttons */}
        <div className="mt-6 flex gap-4 justify-center">
          <Button
            variant="outline"
            onClick={() => router.push('/chat')}
            disabled={isSaving}
          >
            대화로 돌아가기
          </Button>
          <Button onClick={handleSave} disabled={isSaving} size="lg">
            {isSaving ? '저장 중...' : '저장하고 완료하기'}
          </Button>
        </div>
      </div>
    </div>
  );
}

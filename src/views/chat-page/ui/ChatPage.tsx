'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { MessageList } from '@/widgets/message-list';
import { ChatInput } from '@/widgets/chat-input';
import { ChatHeader } from './ChatHeader';
import { createSession, useSessionStore } from '@/entities/chat-session';
import { useSendMessage } from '@/features/send-message';
import { useGenerateDiary } from '@/features/generate-diary';
import { useGenerateImage } from '@/features/generate-image';
import { useToast } from '@/hooks/use-toast';

/**
 * Chat page component
 * Manages conversation flow and diary generation
 */
export function ChatPage() {
  const router = useRouter();
  const { toast } = useToast();
  const currentSessionId = useSessionStore((state) => state.currentSessionId);
  const diaryDate = useSessionStore((state) => state.diaryDate);
  const setSession = useSessionStore((state) => state.setSession);

  const [isEnding, setIsEnding] = useState(false);

  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const { mutateAsync: generateDiary } = useGenerateDiary();
  const { mutateAsync: generateImage } = useGenerateImage();

  // Create session on mount if not exists
  useEffect(() => {
    if (!currentSessionId) {
      const initSession = async () => {
        try {
          // Use diaryDate from store if available, otherwise use today
          const targetDate = diaryDate || format(new Date(), 'yyyy-MM-dd');
          const session = await createSession({ diary_date: targetDate });
          setSession(session.id, session.diary_date);
        } catch (error) {
          console.error('Failed to create session:', error);
          toast({
            title: '오류',
            description: '세션 생성에 실패했어요',
            variant: 'destructive',
          });
          router.push('/');
        }
      };
      initSession();
    }
  }, [currentSessionId, setSession, router, toast]);

  const handleSendMessage = (content: string) => {
    if (!currentSessionId) return;

    sendMessage(
      { sessionId: currentSessionId, content },
      {
        onError: (error) => {
          toast({
            title: '전송 실패',
            description:
              error instanceof Error
                ? error.message
                : '메시지 전송에 실패했어요',
            variant: 'destructive',
          });
        },
      }
    );
  };

  const handleEndChat = async () => {
    if (!currentSessionId) return;

    setIsEnding(true);

    try {
      // Step 1: Generate diary text
      toast({
        title: '일기 생성 중',
        description: 'AI가 일기를 쓰고 있어요...',
      });

      const { diaryText, sessionId } = await generateDiary(currentSessionId);

      // Step 2: Generate image
      toast({
        title: '이미지 생성 중',
        description: '그림을 그리고 있어요... (20-30초 소요)',
      });

      const imageUrl = await generateImage(diaryText);

      // Step 3: Navigate to preview with data
      const params = new URLSearchParams({
        sessionId,
        diaryText,
        imageUrl,
      });

      router.push(`/preview?${params.toString()}`);
    } catch (error) {
      console.error('Failed to end chat:', error);
      toast({
        title: '생성 실패',
        description:
          error instanceof Error ? error.message : '일기 생성에 실패했어요',
        variant: 'destructive',
      });
      setIsEnding(false);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <ChatHeader onEndChat={handleEndChat} isEnding={isEnding} diaryDate={diaryDate} />

      <MessageList sessionId={currentSessionId} isAiResponding={isSending} />

      <ChatInput onSend={handleSendMessage} disabled={isSending || isEnding} />

      {/* Full screen loader when ending chat */}
      {isEnding && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="space-y-2">
              <p className="text-lg font-semibold">일기를 만들고 있어요</p>
              <p className="text-sm text-muted-foreground">
                잠시만 기다려주세요...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

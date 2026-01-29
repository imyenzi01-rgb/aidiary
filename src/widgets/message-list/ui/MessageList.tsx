'use client';

import { useEffect, useRef } from 'react';
import { useMessagesQuery } from '@/entities/chat-message';
import { MessageBubble, TypingIndicator } from './MessageBubble';

interface MessageListProps {
  sessionId: string | null;
  isAiResponding?: boolean;
}

/**
 * Message list widget with auto-scroll
 * Shows conversation history with loading states
 */
export function MessageList({ sessionId, isAiResponding }: MessageListProps) {
  const { data: messages = [], isLoading } = useMessagesQuery(sessionId);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isAiResponding]);

  if (!sessionId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        세션을 시작해주세요
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 space-y-4 p-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'flex',
              i % 2 === 0 ? 'justify-start' : 'justify-end'
            )}
          >
            <div className="h-12 w-64 bg-muted animate-pulse rounded-2xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p className="text-center">
            오늘 하루 어떠셨나요?
            <br />
            편하게 이야기해주세요 😊
          </p>
        </div>
      ) : (
        <>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          {isAiResponding && <TypingIndicator />}
        </>
      )}
    </div>
  );
}

// Import cn utility
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

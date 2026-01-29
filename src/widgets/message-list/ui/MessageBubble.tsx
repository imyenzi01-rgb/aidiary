'use client';

import { cn } from '@/shared/lib/utils';
import type { ChatMessage } from '@/entities/chat-message';

interface MessageBubbleProps {
  message: ChatMessage;
}

/**
 * Individual message bubble
 * AI messages: left-aligned, light background
 * User messages: right-aligned, primary background
 */
export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={cn(
        'flex w-full mb-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'max-w-[80%] px-4 py-3 rounded-2xl',
          'whitespace-pre-wrap break-words',
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-sm'
            : 'bg-muted rounded-bl-sm'
        )}
      >
        <p className="text-sm leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}

/**
 * Typing indicator for AI response
 */
export function TypingIndicator() {
  return (
    <div className="flex w-full justify-start mb-4">
      <div className="bg-muted px-4 py-3 rounded-2xl rounded-bl-sm">
        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
        </div>
      </div>
    </div>
  );
}

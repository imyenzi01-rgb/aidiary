import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMessage, getMessagesBySession } from '@/entities/chat-message';
import { messageKeys } from '@/entities/chat-message/model/useMessagesQuery';
import { getAIResponse } from '../api/chatApi';

interface SendMessageParams {
  sessionId: string;
  content: string;
}

/**
 * Hook to send a user message and get AI response
 * Flow:
 * 1. Save user message to database
 * 2. Fetch conversation history
 * 3. Get AI response
 * 4. Save AI message to database
 * 5. Invalidate query cache
 */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, content }: SendMessageParams) => {
      // 1. Save user message
      await createMessage({
        session_id: sessionId,
        role: 'user',
        content,
      });

      // 2. Get conversation history
      const messages = await getMessagesBySession(sessionId);

      // 3. Get AI response
      const aiResponse = await getAIResponse(messages);

      // 4. Save AI message
      await createMessage({
        session_id: sessionId,
        role: 'assistant',
        content: aiResponse,
      });

      return { userMessage: content, aiResponse };
    },
    onSuccess: (_, variables) => {
      // Invalidate messages query to trigger refetch
      queryClient.invalidateQueries({
        queryKey: messageKeys.bySession(variables.sessionId),
      });
    },
    onError: (error) => {
      console.error('Failed to send message:', error);
    },
  });
}

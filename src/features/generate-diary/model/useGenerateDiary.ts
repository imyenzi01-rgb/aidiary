import { useMutation } from '@tanstack/react-query';
import { getMessagesBySession } from '@/entities/chat-message';
import { generateDiaryText } from '../api/generateDiaryApi';

/**
 * Hook to generate diary text from conversation
 */
export function useGenerateDiary() {
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const messages = await getMessagesBySession(sessionId);

      if (messages.length === 0) {
        throw new Error('대화 내용이 없어요');
      }

      const diaryText = await generateDiaryText(messages);
      return { diaryText, sessionId };
    },
    onError: (error) => {
      console.error('Failed to generate diary:', error);
    },
  });
}

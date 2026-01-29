import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { upsertDiary } from '@/entities/diary';
import { updateSession, useSessionStore } from '@/entities/chat-session';
import { diaryKeys } from '@/entities/diary/model/useDiariesQuery';

interface SaveDiaryParams {
  sessionId: string;
  diaryDate: string;
  diaryText: string;
  imageUrl: string | null;
}

/**
 * Hook to save diary entry
 * Updates session status to 'completed' and navigates to calendar
 */
export function useSaveDiary() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useSessionStore((state) => state.clearSession);

  return useMutation({
    mutationFn: async ({
      sessionId,
      diaryDate,
      diaryText,
      imageUrl,
    }: SaveDiaryParams) => {
      // Save or update diary (upsert)
      const diary = await upsertDiary({
        session_id: sessionId,
        diary_date: diaryDate,
        diary_text: diaryText,
        image_url: imageUrl,
      });

      // Update session status
      await updateSession(sessionId, { status: 'completed' });

      return diary;
    },
    onSuccess: () => {
      // Clear session from store
      clearSession();

      // Invalidate diary queries
      queryClient.invalidateQueries({ queryKey: diaryKeys.all });

      // Navigate to calendar
      router.push('/');
    },
    onError: (error) => {
      console.error('Failed to save diary:', error);
    },
  });
}

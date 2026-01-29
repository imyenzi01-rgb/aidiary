import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createSession, useSessionStore } from '@/entities/chat-session';
import { format } from 'date-fns';

/**
 * Hook to create a new chat session
 * Automatically navigates to chat page on success
 */
export function useCreateSession() {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);

  return useMutation({
    mutationFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      return createSession({ diary_date: today });
    },
    onSuccess: (session) => {
      setSession(session.id, session.diary_date);
      router.push('/chat');
    },
    onError: (error) => {
      console.error('Failed to create session:', error);
    },
  });
}

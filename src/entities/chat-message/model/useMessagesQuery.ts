import { useQuery } from '@tanstack/react-query';
import { getMessagesBySession } from '../api/messageApi';

/**
 * Query key factory for message queries
 */
export const messageKeys = {
  all: ['messages'] as const,
  bySession: (sessionId: string) =>
    [...messageKeys.all, 'session', sessionId] as const,
};

/**
 * Hook to fetch messages for a session
 * Enables automatic refetching for real-time updates
 */
export function useMessagesQuery(sessionId: string | null) {
  return useQuery({
    queryKey: messageKeys.bySession(sessionId || ''),
    queryFn: () => getMessagesBySession(sessionId!),
    enabled: !!sessionId,
    refetchInterval: 2000, // Poll every 2 seconds for new messages
    staleTime: 1000,
  });
}

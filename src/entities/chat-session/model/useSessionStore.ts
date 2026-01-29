import { create } from 'zustand';

interface SessionState {
  currentSessionId: string | null;
  diaryDate: string | null;
  setSession: (sessionId: string, diaryDate: string) => void;
  clearSession: () => void;
}

/**
 * Zustand store for current chat session
 * Persists active session ID across navigation
 */
export const useSessionStore = create<SessionState>((set) => ({
  currentSessionId: null,
  diaryDate: null,
  setSession: (sessionId, diaryDate) =>
    set({ currentSessionId: sessionId, diaryDate }),
  clearSession: () => set({ currentSessionId: null, diaryDate: null }),
}));

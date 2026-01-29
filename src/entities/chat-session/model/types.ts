/**
 * Chat session entity types
 */

export interface ChatSession {
  id: string;
  created_at: string;
  status: 'active' | 'completed';
  diary_date: string;
}

export type CreateChatSessionDTO = {
  diary_date: string;
  status?: 'active' | 'completed';
};

export type UpdateChatSessionDTO = {
  status?: 'active' | 'completed';
};

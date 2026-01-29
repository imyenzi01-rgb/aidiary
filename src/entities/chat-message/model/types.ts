/**
 * Chat message entity types
 */

export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export type CreateChatMessageDTO = {
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
};

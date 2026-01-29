import { supabase } from '@/shared/api/supabase';
import type { ChatMessage, CreateChatMessageDTO } from '../model/types';

/**
 * Get all messages for a session, ordered by creation time
 */
export async function getMessagesBySession(
  sessionId: string
): Promise<ChatMessage[]> {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []) as ChatMessage[];
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw new Error('메시지를 불러오는데 실패했어요');
  }
}

/**
 * Create a new message
 */
export async function createMessage(
  message: CreateChatMessageDTO
): Promise<ChatMessage> {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert(message)
      .select()
      .single();

    if (error) throw error;
    return data as ChatMessage;
  } catch (error) {
    console.error('Error creating message:', error);
    throw new Error('메시지 저장에 실패했어요');
  }
}

/**
 * Get the latest N messages from a session
 */
export async function getLatestMessages(
  sessionId: string,
  limit: number = 10
): Promise<ChatMessage[]> {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return ((data || []) as ChatMessage[]).reverse(); // Return in chronological order
  } catch (error) {
    console.error('Error fetching latest messages:', error);
    throw new Error('최근 메시지를 불러오는데 실패했어요');
  }
}

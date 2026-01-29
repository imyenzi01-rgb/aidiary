import { supabase } from '@/shared/api/supabase';
import type {
  ChatSession,
  CreateChatSessionDTO,
  UpdateChatSessionDTO,
} from '../model/types';

/**
 * Create a new chat session
 */
export async function createSession(
  session: CreateChatSessionDTO
): Promise<ChatSession> {
  try {
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({
        ...session,
        status: session.status || 'active',
      })
      .select()
      .single();

    if (error) throw error;
    return data as ChatSession;
  } catch (error) {
    console.error('Error creating session:', error);
    throw new Error('세션 생성에 실패했어요');
  }
}

/**
 * Update session status or data
 */
export async function updateSession(
  id: string,
  updates: UpdateChatSessionDTO
): Promise<ChatSession> {
  try {
    const { data, error } = await supabase
      .from('chat_sessions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as ChatSession;
  } catch (error) {
    console.error('Error updating session:', error);
    throw new Error('세션 업데이트에 실패했어요');
  }
}

/**
 * Get session by ID
 */
export async function getSessionById(id: string): Promise<ChatSession | null> {
  try {
    const { data, error } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    return data as ChatSession;
  } catch (error) {
    console.error('Error fetching session:', error);
    throw new Error('세션을 불러오는데 실패했어요');
  }
}

/**
 * Check if a session exists for a specific date
 */
export async function getSessionByDate(
  date: string
): Promise<ChatSession | null> {
  try {
    const { data, error } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('diary_date', date)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    return data as ChatSession;
  } catch (error) {
    console.error('Error fetching session by date:', error);
    return null;
  }
}

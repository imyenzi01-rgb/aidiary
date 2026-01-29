import { createClient } from '@supabase/supabase-js';
import { env } from '@/shared/config/env';

/**
 * Database schema types
 */
export interface Database {
  public: {
    Tables: {
      chat_sessions: {
        Row: {
          id: string;
          created_at: string;
          status: 'active' | 'completed';
          diary_date: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          status?: 'active' | 'completed';
          diary_date: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          status?: 'active' | 'completed';
          diary_date?: string;
        };
      };
      chat_messages: {
        Row: {
          id: string;
          session_id: string;
          role: 'user' | 'assistant';
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          role: 'user' | 'assistant';
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          role?: 'user' | 'assistant';
          content?: string;
          created_at?: string;
        };
      };
      diaries: {
        Row: {
          id: string;
          session_id: string;
          diary_date: string;
          diary_text: string;
          image_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          diary_date: string;
          diary_text: string;
          image_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          diary_date?: string;
          diary_text?: string;
          image_url?: string | null;
          created_at?: string;
        };
      };
    };
  };
}

/**
 * Supabase client instance
 * Use this for all database operations
 */
export const supabase = createClient<Database>(
  env.supabase.url,
  env.supabase.anonKey
);

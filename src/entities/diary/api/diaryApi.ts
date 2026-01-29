import { supabase } from '@/shared/api/supabase';
import type { Diary, CreateDiaryDTO } from '../model/types';

/**
 * Fetch all diaries ordered by date (newest first)
 */
export async function getAllDiaries(): Promise<Diary[]> {
  try {
    const { data, error } = await supabase
      .from('diaries')
      .select('*')
      .order('diary_date', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching diaries:', error);
    throw new Error('일기 목록을 불러오는데 실패했어요');
  }
}

/**
 * Fetch diary by specific date (YYYY-MM-DD format)
 */
export async function getDiaryByDate(date: string): Promise<Diary | null> {
  try {
    const { data, error } = await supabase
      .from('diaries')
      .select('*')
      .eq('diary_date', date)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null;
      }
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error fetching diary by date:', error);
    throw new Error('일기를 불러오는데 실패했어요');
  }
}

/**
 * Create a new diary entry
 */
export async function createDiary(diary: CreateDiaryDTO): Promise<Diary> {
  try {
    const { data, error } = await supabase
      .from('diaries')
      .insert(diary)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating diary:', error);
    throw new Error('일기 저장에 실패했어요');
  }
}

/**
 * Upsert diary - Insert or update if exists
 */
export async function upsertDiary(diary: CreateDiaryDTO): Promise<Diary> {
  try {
    const { data, error } = await supabase
      .from('diaries')
      .upsert(diary, {
        onConflict: 'diary_date',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error upserting diary:', error);
    throw new Error('일기 저장에 실패했어요');
  }
}

/**
 * Get diaries for a specific month
 */
export async function getDiariesByMonth(
  year: number,
  month: number
): Promise<Diary[]> {
  try {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

    const { data, error } = await supabase
      .from('diaries')
      .select('*')
      .gte('diary_date', startDate)
      .lte('diary_date', endDate)
      .order('diary_date', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching diaries by month:', error);
    throw new Error('월별 일기를 불러오는데 실패했어요');
  }
}

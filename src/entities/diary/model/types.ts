/**
 * Diary entity types
 */

export interface Diary {
  id: string;
  session_id: string;
  diary_date: string;
  diary_text: string;
  image_url: string | null;
  created_at: string;
}

export type CreateDiaryDTO = {
  session_id: string;
  diary_date: string;
  diary_text: string;
  image_url?: string | null;
};

export type UpdateDiaryDTO = {
  diary_text?: string;
  image_url?: string | null;
};

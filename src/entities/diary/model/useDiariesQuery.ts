import { useQuery } from '@tanstack/react-query';
import { getAllDiaries, getDiariesByMonth } from '../api/diaryApi';

/**
 * Query key factory for diary queries
 */
export const diaryKeys = {
  all: ['diaries'] as const,
  lists: () => [...diaryKeys.all, 'list'] as const,
  list: (filters: string) => [...diaryKeys.lists(), { filters }] as const,
  month: (year: number, month: number) =>
    [...diaryKeys.all, 'month', year, month] as const,
};

/**
 * Hook to fetch all diaries
 */
export function useDiariesQuery() {
  return useQuery({
    queryKey: diaryKeys.lists(),
    queryFn: getAllDiaries,
    staleTime: 60 * 1000, // 60 seconds
  });
}

/**
 * Hook to fetch diaries for a specific month
 */
export function useDiariesByMonthQuery(year: number, month: number) {
  return useQuery({
    queryKey: diaryKeys.month(year, month),
    queryFn: () => getDiariesByMonth(year, month),
    staleTime: 60 * 1000,
  });
}

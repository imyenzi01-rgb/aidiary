import { useMutation } from '@tanstack/react-query';
import { generateImage } from '../api/generateImageApi';

/**
 * Hook to generate image from diary text
 * Note: This can take 20-30 seconds
 */
export function useGenerateImage() {
  return useMutation({
    mutationFn: async (diaryText: string) => {
      const imageUrl = await generateImage(diaryText);
      return imageUrl;
    },
    onError: (error) => {
      console.error('Failed to generate image:', error);
    },
  });
}

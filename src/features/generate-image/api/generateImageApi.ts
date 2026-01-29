/**
 * Generate image using DALL-E 3 via server API
 */
export async function generateImage(diaryText: string): Promise<string> {
  try {
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ diaryText }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate image');
    }

    const data = await response.json();
    return data.imageUrl;
  } catch (error) {
    console.error('Error generating image:', error);

    if (error instanceof Error) {
      if (error.message.includes('rate_limit') || error.message.includes('429')) {
        throw new Error('요청이 너무 많아요. 잠시 후 다시 시도해주세요.');
      }
      if (error.message.includes('content_policy') || error.message.includes('콘텐츠 정책')) {
        throw new Error('콘텐츠 정책 위반으로 이미지를 생성할 수 없어요.');
      }
      throw new Error(error.message);
    }

    throw new Error('이미지 생성에 실패했어요. 다시 시도해주세요.');
  }
}

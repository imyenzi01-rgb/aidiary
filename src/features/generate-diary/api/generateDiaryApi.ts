import type { ChatMessage } from '@/entities/chat-message';

/**
 * Generate diary text from conversation messages via server API
 */
export async function generateDiaryText(
  messages: ChatMessage[]
): Promise<string> {
  try {
    const response = await fetch('/api/generate-diary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate diary');
    }

    const data = await response.json();
    return data.diaryText;
  } catch (error) {
    console.error('Error generating diary text:', error);

    if (error instanceof Error) {
      if (error.message.includes('rate_limit') || error.message.includes('429')) {
        throw new Error('요청이 너무 많아요. 잠시 후 다시 시도해주세요.');
      }
      throw new Error(error.message);
    }

    throw new Error('일기 생성에 실패했어요. 다시 시도해주세요.');
  }
}

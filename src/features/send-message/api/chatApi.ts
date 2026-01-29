import type { ChatMessage } from '@/entities/chat-message';

/**
 * Get AI response from server API route
 */
export async function getAIResponse(messages: ChatMessage[]): Promise<string> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to get AI response');
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error('Error getting AI response:', error);

    if (error instanceof Error) {
      if (error.message.includes('rate_limit') || error.message.includes('429')) {
        throw new Error('요청이 너무 많아요. 잠시 후 다시 시도해주세요.');
      }
      if (error.message.includes('401') || error.message.includes('API key')) {
        throw new Error('API 키 오류가 발생했어요. 관리자에게 문의해주세요.');
      }
      throw new Error(error.message);
    }

    throw new Error('AI 응답을 받는데 실패했어요. 다시 시도해주세요.');
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/shared/api/openai';
import { DIARY_GENERATION_PROMPT } from '@/shared/lib/prompts';

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid messages format' },
        { status: 400 }
      );
    }

    const conversationText = messages
      .map((msg: any) => `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}`)
      .join('\n');

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: DIARY_GENERATION_PROMPT },
        {
          role: 'user',
          content: `다음 대화를 바탕으로 일기를 작성해주세요:\n\n${conversationText}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const diaryText = completion.choices[0]?.message?.content;

    if (!diaryText) {
      return NextResponse.json(
        { error: 'Empty diary text from OpenAI' },
        { status: 500 }
      );
    }

    return NextResponse.json({ diaryText: diaryText.trim() });
  } catch (error: any) {
    console.error('Diary generation error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to generate diary' },
      { status: 500 }
    );
  }
}

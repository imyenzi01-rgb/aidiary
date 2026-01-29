import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/shared/api/openai';
import {
  generateImagePromptFromDiary,
  createDallEPrompt,
} from '@/shared/lib/prompts';

export async function POST(request: NextRequest) {
  try {
    const { diaryText } = await request.json();

    if (!diaryText) {
      return NextResponse.json(
        { error: 'Diary text is required' },
        { status: 400 }
      );
    }

    // Step 1: Generate English prompt from diary text
    const promptCompletion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: generateImagePromptFromDiary(diaryText),
        },
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    const sceneDescription = promptCompletion.choices[0]?.message?.content;

    if (!sceneDescription) {
      return NextResponse.json(
        { error: 'Failed to generate image prompt' },
        { status: 500 }
      );
    }

    const fullPrompt = createDallEPrompt(sceneDescription.trim());
    console.log('DALL-E prompt:', fullPrompt);

    // Step 2: Generate image with DALL-E 3
    const imageResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt: fullPrompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      style: 'natural',
    });

    const imageUrl = imageResponse.data[0]?.url;

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'No image URL returned from DALL-E' },
        { status: 500 }
      );
    }

    return NextResponse.json({ imageUrl });
  } catch (error: any) {
    console.error('Image generation error:', error);

    if (error?.status === 400 && error?.message?.includes('content_policy')) {
      return NextResponse.json(
        { error: '콘텐츠 정책 위반으로 이미지를 생성할 수 없어요.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error?.message || 'Failed to generate image' },
      { status: 500 }
    );
  }
}

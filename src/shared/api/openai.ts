import OpenAI from 'openai';
import { env } from '@/shared/config/env';

/**
 * OpenAI client instance
 * Use this for all AI operations (chat, image generation)
 */
export const openai = new OpenAI({
  apiKey: env.openai.apiKey,
});

/**
 * Validates OpenAI API key by making a test call
 */
export async function validateOpenAIKey(): Promise<boolean> {
  try {
    await openai.models.list();
    return true;
  } catch (error) {
    console.error('OpenAI API key validation failed:', error);
    return false;
  }
}

import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';

if (!apiKey) {
  console.warn('⚠️  GEMINI_API_KEY is not set. AI features will not work.');
}

export const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: { 'User-Agent': 'u-think-backend' },
  },
});

/** Retry helper for 503 overload & model fallback errors */
export async function generateWithRetry(
  model: any,
  config: any,
  maxRetries = 3
): Promise<any> {
  const modelsToTry = [
    config.model || 'gemini-2.0-flash',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
  ];

  let lastError: any = null;

  for (const modelName of Array.from(new Set(modelsToTry))) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await model.generateContent({
          ...config,
          model: modelName,
        });
      } catch (error: any) {
        lastError = error;
        const is503 =
          error?.code === 503 ||
          error?.status === 503 ||
          error?.message?.includes('503');
        if (is503 && i < maxRetries - 1) {
          const delay = Math.pow(2, i) * 800 + Math.random() * 500;
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
        // If 404 or model not found error, break retry loop and try next model
        break;
      }
    }
  }

  throw lastError || new Error('All Gemini AI model attempts failed.');
}

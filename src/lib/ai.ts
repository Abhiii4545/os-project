import { GoogleGenAI } from '@google/genai';
import { SystemState } from '../types';

export async function analyzeDeadlockRisk(state: SystemState): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze the following system state for deadlock risks.
    System State:
    ${JSON.stringify(state, null, 2)}

    Provide a professional, concise analysis.
    1. Identify if there is a current deadlock or a high risk of one. Include a confidence score (0-100%) for your prediction.
    2. Explain the circular wait or resource contention if any.
    3. Suggest specific actions categorized by:
       - Deadlock Prevention (e.g., resource ordering, avoiding hold-and-wait)
       - Deadlock Avoidance (e.g., Banker's algorithm insights)
       - Deadlock Detection & Recovery (e.g., killing specific processes, preemption)
    Format the response in Markdown.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text || 'No analysis generated.';
}

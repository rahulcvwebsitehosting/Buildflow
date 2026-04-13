
import { GoogleGenAI } from "@google/genai";

// Initialize the GoogleGenAI client using the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a professional summary of job activities using Gemini.
 */
export const generateJobSummary = async (jobTitle: string, activities: string[]) => {
  try {
    // Using gemini-3-flash-preview for basic text summarization tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a project coordinator in construction. Summarize the following site activities for the job "${jobTitle}" into a professional client update (max 100 words).
      Activities:
      ${activities.join('\n')}`,
      config: {
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("AI Summary failed", error);
    return "Could not generate summary at this time.";
  }
};

/**
 * Suggests a detailed construction project scope using Gemini.
 * Optimized for speed using the flash model.
 */
export const suggestJobDescription = async (jobTitle: string) => {
  try {
    // Using 'gemini-3-flash-preview' for significantly lower latency on text generation.
    // This model is 2-3x faster than Pro for standard text generation tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a detailed 3-step professional construction project scope for the following job title: "${jobTitle}". Keep it concise and formatted as a bulleted list.`,
      config: {
        temperature: 0.5,
      },
    });
    return response.text;
  } catch (error) {
    console.error("AI Description suggestion failed", error);
    return "Provide details about the site work, materials, and expected outcomes.";
  }
};

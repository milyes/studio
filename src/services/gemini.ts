import { GoogleGenAI, Modality } from "@google/genai";
import { MediaItem, MediaType } from "../types";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export const hasApiKey = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    return await (window as any).aistudio.hasSelectedApiKey();
  }
  return false;
};

export const openKeySelector = async (): Promise<void> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    await (window as any).aistudio.openSelectKey();
  }
};

export const generateImage = async (prompt: string, style?: string, negativePrompt?: string, usePro: boolean = false): Promise<string> => {
  let fullPrompt = prompt;
  if (style && style !== 'none') {
    fullPrompt = `Style: ${style}. ${fullPrompt}`;
  }
  if (negativePrompt) {
    fullPrompt = `${fullPrompt}. Negative prompt: ${negativePrompt}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: usePro ? 'gemini-3.1-flash-image-preview' : 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: fullPrompt }],
      },
      config: usePro ? {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      } : undefined
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    
    // First pass: Look for image data
    for (const part of parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    // Second pass: Look for text (refusal or explanation)
    for (const part of parts) {
      if (part.text) {
        throw new Error(`Model refusal: ${part.text}`);
      }
    }

    throw new Error("The model did not return an image or a reason for failure.");
  } catch (error: any) {
    console.error('Image generation error:', error);
    if (error.message?.includes('No image generated') || error.message?.includes('refusal')) {
      throw error;
    }
    throw new Error(`Image generation failed: ${error.message || 'Unknown error'}`);
  }
};

export const generateText = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are a creative assistant in a media studio. Provide high-quality, creative, and well-structured text based on the user's prompt. If they ask for a story, make it engaging. If they ask for information, make it clear and concise.",
    }
  });
  return response.text || "No response";
};

export const generateSpeech = async (text: string, voice: string = 'Kore'): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice as any },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (base64Audio) {
    return `data:audio/mpeg;base64,${base64Audio}`;
  }
  throw new Error("No audio generated");
};

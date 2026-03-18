export type MediaType = 'image' | 'text' | 'audio';

export interface MediaItem {
  id: string;
  type: MediaType;
  content: string; // Base64 for image/audio, text for text
  prompt: string;
  timestamp: number;
  metadata?: {
    voice?: string;
    aspectRatio?: string;
    style?: string;
    negativePrompt?: string;
  };
}

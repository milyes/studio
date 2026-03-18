import React, { useState } from 'react';
import { Image, Type, Mic, Loader2, Sparkles } from 'lucide-react';
import { generateImage, generateText, generateSpeech, hasApiKey, openKeySelector } from '../services/gemini';
import { MediaItem, MediaType } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { translations, Language } from '../i18n';
import { AlertCircle } from 'lucide-react';

interface MediaGeneratorProps {
  onMediaGenerated: (item: MediaItem) => void;
  lang: Language;
}

export const MediaGenerator: React.FC<MediaGeneratorProps> = ({ onMediaGenerated, lang }) => {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [style, setStyle] = useState('none');
  const [activeType, setActiveType] = useState<MediaType>('image');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voice, setVoice] = useState('Kore');
  const [hasProKey, setHasProKey] = useState(false);

  const t = translations[lang];

  React.useEffect(() => {
    const checkKey = async () => {
      const selected = await hasApiKey();
      setHasProKey(selected);
    };
    checkKey();
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      let content = '';
      if (activeType === 'image') {
        content = await generateImage(prompt, style, negativePrompt, hasProKey);
      } else if (activeType === 'text') {
        content = await generateText(prompt);
      } else if (activeType === 'audio') {
        content = await generateSpeech(prompt, voice);
      }

      const newItem: MediaItem = {
        id: Math.random().toString(36).substring(7),
        type: activeType,
        content,
        prompt: activeType === 'image' && style !== 'none' ? `[${style}] ${prompt}` : prompt,
        timestamp: Date.now(),
        metadata: activeType === 'audio' ? { voice } : activeType === 'image' ? { style, negativePrompt } : undefined,
      };
      onMediaGenerated(newItem);
      setPrompt('');
      setNegativePrompt('');
    } catch (err: any) {
      console.error('Generation failed:', err);
      setError(err.message || 'Generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenKeySelector = async () => {
    await openKeySelector();
    setHasProKey(true);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <div className="flex justify-center space-x-4">
        {[
          { id: 'image', icon: Image, label: t.image },
          { id: 'text', icon: Type, label: t.text },
          { id: 'audio', icon: Mic, label: t.speech },
        ].map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveType(type.id as MediaType)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-full transition-all ${
              activeType === type.id
                ? 'bg-black text-white'
                : 'bg-black/5 text-black/60 hover:bg-black/10'
            }`}
          >
            <type.icon size={18} />
            <span className="font-medium">{type.label}</span>
          </button>
        ))}
      </div>

      <div className="glass-panel p-6 space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            activeType === 'image'
              ? t.placeholderImage
              : activeType === 'text'
              ? t.placeholderText
              : t.placeholderAudio
          }
          className="input-field min-h-[120px] resize-none text-lg"
        />

        {activeType === 'image' && (
          <div className="space-y-4">
            {!hasProKey && (
              <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2 text-amber-800 text-xs font-medium">
                  <AlertCircle size={14} />
                  <span>Unlock high-quality 1K generation with Pro mode</span>
                </div>
                <button
                  onClick={handleOpenKeySelector}
                  className="text-[10px] bg-amber-200 hover:bg-amber-300 text-amber-900 px-2 py-1 rounded-md font-bold uppercase tracking-wider transition-colors"
                >
                  Enable Pro
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-black/40 uppercase tracking-widest font-mono block">
                {t.style}
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="input-field py-2 text-sm"
              >
                {['none', 'cinematic', 'digitalArt', 'photographic', 'anime', 'render3d', 'minimalist'].map((s) => (
                  <option key={s} value={s} className="bg-white text-black">
                    {t[s as keyof typeof t] || s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-black/40 uppercase tracking-widest font-mono block">
                {t.negativePrompt}
              </label>
              <input
                type="text"
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="blurry, low quality..."
                className="input-field py-2 text-sm"
              />
            </div>
          </div>
        </div>
        )}

        {activeType === 'audio' && (
          <div className="flex items-center space-x-4">
            <span className="text-sm text-black/40 uppercase tracking-wider font-mono">{t.voice}:</span>
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className="bg-black/5 border border-black/5 rounded-lg px-3 py-1 text-sm focus:outline-none"
            >
              {['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].map((v) => (
                <option key={v} value={v} className="bg-white text-black">
                  {v}
                </option>
              ))}
            </select>
          </div>
        )}

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="btn-primary w-full flex items-center justify-center space-x-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>{t.generating}</span>
            </>
          ) : (
            <>
              <Sparkles size={20} />
              <span>{t.generateBtn} {translations[lang][activeType as keyof typeof translations['en']]}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { MediaItem } from '../types';
import { Trash2, Download, Play, Pause, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { translations, Language } from '../i18n';

interface GalleryProps {
  items: MediaItem[];
  onDelete: (id: string) => void;
  lang: Language;
}

export const Gallery: React.FC<GalleryProps> = ({ items, onDelete, lang }) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const t = translations[lang];

  const toggleAudio = (item: MediaItem) => {
    if (playingId === item.id) {
      audioRef.current?.pause();
      setPlayingId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = item.content;
        audioRef.current.play();
        setPlayingId(item.id);
      }
    }
  };

  const copyToClipboard = (item: MediaItem) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
      <audio
        ref={audioRef}
        onEnded={() => setPlayingId(null)}
        className="hidden"
      />
      <AnimatePresence mode="popLayout">
        {items.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-panel overflow-hidden group"
          >
            <div className="relative aspect-square bg-black/5">
              {item.type === 'image' && (
                <img
                  src={item.content}
                  alt={item.prompt}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              )}
              {item.type === 'text' && (
                <div className="p-6 h-full overflow-y-auto text-sm leading-relaxed text-black/80 font-mono">
                  {item.content}
                </div>
              )}
              {item.type === 'audio' && (
                <div className="flex items-center justify-center h-full">
                  <button
                    onClick={() => toggleAudio(item)}
                    className="w-20 h-20 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-all"
                  >
                    {playingId === item.id ? (
                      <Pause size={32} className="text-black" />
                    ) : (
                      <Play size={32} className="text-black ml-1" />
                    )}
                  </button>
                </div>
              )}

              <div className="absolute inset-0 bg-white/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                <div className="flex bg-white shadow-xl rounded-full p-2 border border-black/5 space-x-2">
                  {item.type === 'text' && (
                    <button
                      onClick={() => copyToClipboard(item)}
                      title={t.copySuccess}
                      className="p-3 bg-blue-500/10 text-blue-600 rounded-full hover:bg-blue-500/20 transition-all"
                    >
                      {copiedId === item.id ? <Check size={20} /> : <Copy size={20} />}
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(item.id)}
                    title={t.delete}
                    className="p-3 bg-red-500/10 text-red-600 rounded-full hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 size={20} />
                  </button>
                  <a
                    href={item.content}
                    download={`ai-media-${item.id}`}
                    title={t.download}
                    className="p-3 bg-black/5 text-black rounded-full hover:bg-black/10 transition-all"
                  >
                    <Download size={20} />
                  </a>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-black/5">
              <div className="flex justify-between items-start mb-1">
                <p className="text-xs text-black/40 uppercase tracking-widest font-mono">
                  {translations[lang][item.type as keyof typeof translations['en']]} 
                  {item.metadata?.style && item.metadata.style !== 'none' && ` • ${t[item.metadata.style as keyof typeof t] || item.metadata.style}`}
                  {` • ${new Date(item.timestamp).toLocaleTimeString()}`}
                </p>
              </div>
              <p className="text-sm text-black/70 line-clamp-2 italic">
                "{item.prompt}"
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

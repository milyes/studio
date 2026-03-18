import React, { useState, useEffect } from 'react';
import { MediaGenerator } from './components/MediaGenerator';
import { Gallery } from './components/Gallery';
import { MediaItem } from './types';
import { Sparkles, Layers, History, Info, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { translations, Language } from './i18n';

export default function App() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [activeTab, setActiveTab] = useState<'generate' | 'gallery'>('generate');
  const [lang, setLang] = useState<Language>('fr'); // Default to French as requested

  const t = translations[lang];

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('ia22_media_items');
    const savedLang = localStorage.getItem('ia22_lang') as Language;
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load items', e);
      }
    }
    if (savedLang) {
      setLang(savedLang);
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('ia22_media_items', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('ia22_lang', lang);
  }, [lang]);

  const handleMediaGenerated = (item: MediaItem) => {
    setItems((prev) => [item, ...prev]);
    setActiveTab('gallery');
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleLang = () => {
    setLang(prev => prev === 'en' ? 'fr' : 'en');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="border-b border-black/5 px-8 py-6 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
            <Layers className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tighter uppercase font-mono">IA22_AIMEDIAB</h1>
            <p className="text-[10px] text-black/40 uppercase tracking-[0.2em] font-mono">Multimodal Studio</p>
          </div>
        </div>

        <nav className="flex items-center space-x-1 bg-black/5 p-1 rounded-full border border-black/5">
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === 'generate' ? 'bg-black text-white' : 'text-black/60 hover:text-black'
            }`}
          >
            {t.generate}
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === 'gallery' ? 'bg-black text-white' : 'text-black/60 hover:text-black'
            }`}
          >
            {t.studio} ({items.length})
          </button>
        </nav>

        <div className="flex items-center space-x-4">
          <button 
            onClick={toggleLang}
            className="flex items-center space-x-2 px-3 py-1.5 bg-black/5 hover:bg-black/10 border border-black/5 rounded-lg transition-all text-xs font-mono uppercase tracking-widest"
          >
            <Globe size={14} />
            <span>{lang}</span>
          </button>
          <button className="text-black/40 hover:text-black transition-colors">
            <Info size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {activeTab === 'generate' ? (
            <div className="space-y-12">
              <div className="text-center space-y-4">
                <h2 className="text-6xl font-display italic tracking-tight">{t.createWithoutLimits}</h2>
                <p className="text-black/40 max-w-xl mx-auto text-lg leading-relaxed">
                  {t.subtitle}
                </p>
              </div>
              <MediaGenerator onMediaGenerated={handleMediaGenerated} lang={lang} />
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-display italic">{t.creations}</h2>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2 px-4 py-2 bg-black/5 hover:bg-black/10 border border-black/5 rounded-full transition-all text-xs font-mono uppercase tracking-widest cursor-pointer">
                    <Sparkles size={14} />
                    <span>{t.upload}</span>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*,audio/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const newItem: MediaItem = {
                              id: Math.random().toString(36).substring(7),
                              type: file.type.startsWith('image/') ? 'image' : 'audio',
                              content: event.target?.result as string,
                              prompt: file.name,
                              timestamp: Date.now(),
                            };
                            handleMediaGenerated(newItem);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  <div className="flex items-center space-x-2 text-black/40 font-mono text-xs uppercase tracking-widest">
                    <History size={14} />
                    <span>{t.recentActivity}</span>
                  </div>
                </div>
              </div>
              {items.length === 0 ? (
                <div className="glass-panel p-20 text-center space-y-4">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                    <Sparkles className="text-white/20" size={32} />
                  </div>
                  <p className="text-white/40">{t.emptyStudio}</p>
                  <button
                    onClick={() => setActiveTab('generate')}
                    className="btn-primary"
                  >
                    {t.goToGenerator}
                  </button>
                </div>
              ) : (
                <Gallery items={items} onDelete={handleDelete} lang={lang} />
              )}
            </div>
          )}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 px-8 py-6 flex items-center justify-between text-[10px] text-white/30 uppercase tracking-[0.2em] font-mono">
        <div>© 2026 IA22_AIMEDIAB • {t.poweredBy}</div>
        <div className="flex space-x-6">
          <a href="#" className="hover:text-white transition-colors">{t.documentation}</a>
          <a href="#" className="hover:text-white transition-colors">{t.privacy}</a>
          <a href="#" className="hover:text-white transition-colors">{t.terms}</a>
        </div>
      </footer>
    </div>
  );
}

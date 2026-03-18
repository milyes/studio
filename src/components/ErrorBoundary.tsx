import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { translations, Language } from '../i18n';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const lang = (localStorage.getItem('ia22_lang') as Language) || 'fr';
      const t = translations[lang];

      return (
        <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-6">
          <div className="glass-panel p-8 max-w-md w-full text-center space-y-6">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="text-red-500" size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-black">{t.errorTitle}</h2>
              <p className="text-black/40 text-sm">
                {t.errorSubtitle}
              </p>
            </div>
            {this.state.error && (
              <div className="bg-black/5 p-4 rounded-lg text-left overflow-auto max-h-32">
                <code className="text-xs text-red-600 font-mono">
                  {this.state.error.message}
                </code>
              </div>
            )}
            <button
              onClick={() => window.location.reload()}
              className="btn-primary w-full flex items-center justify-center space-x-2"
            >
              <RefreshCw size={18} />
              <span>{t.reload}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

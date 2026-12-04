import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Language } from '../types';

interface ErrorBoundaryProps {
  language: Language;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class FirestoreErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unknown error',
    };
  }

  override componentDidCatch(error: Error) {
    console.error('CareMap ErrorBoundary caught:', error);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  override render() {
    const { language, children } = this.props;
    if (this.state.hasError) {
      return (
        <div className="bg-white border border-rose-200 rounded-3xl p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7 text-rose-600" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#0F294A]">
            {language === 'kk'
              ? 'Деректерді жүктеу кезінде қате шықты'
              : 'Произошла ошибка при загрузке данных'}
          </h3>
          <p className="text-slate-700 text-base max-w-xl mx-auto">
            {language === 'kk'
              ? 'Қамқорлық картасының дерекқорымен байланыста ақау туындады. Қайта жүктеп көріңіз.'
              : 'Возникла ошибка при обращении к базе данных Карты заботы. Попробуйте обновить раздел.'}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[48px]"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{language === 'kk' ? 'Қайта жүктеу' : 'Попробовать снова'}</span>
          </button>
        </div>
      );
    }

    return children;
  }
}

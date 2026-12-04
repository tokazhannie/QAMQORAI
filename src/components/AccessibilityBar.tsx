import React from 'react';
import { Globe, Heart, MapPin, Type } from 'lucide-react';
import { FontScale, Language, PageSection } from '../types';

interface AccessibilityBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
  activeSection: PageSection;
  onNavigate: (section: PageSection) => void;
}

export const AccessibilityBar: React.FC<AccessibilityBarProps> = ({
  language,
  onLanguageChange,
  fontScale,
  onFontScaleChange,
  activeSection,
  onNavigate,
}) => {
  const fontOptions: Array<{ id: FontScale; label: string; aria: string }> = [
    {
      id: 'normal',
      label: 'А',
      aria: language === 'kk' ? 'Қалыпты қаріп' : 'Обычный шрифт',
    },
    {
      id: 'large',
      label: 'А+',
      aria: language === 'kk' ? 'Үлкен қаріп' : 'Крупный шрифт',
    },
    {
      id: 'xlarge',
      label: 'А++',
      aria: language === 'kk' ? 'Өте үлкен қаріп' : 'Очень крупный шрифт',
    },
  ];

  const sectionTabs: Array<{
    id: PageSection;
    kk: string;
    ru: string;
    title?: string;
    withCareIcon?: boolean;
  }> = [
    { id: 'kaspi', kk: 'Kaspi', ru: 'Kaspi' },
    { id: 'egov', kk: 'eGov', ru: 'eGov' },
    { id: 'health', kk: 'Дәрігер', ru: 'Врач' },
    { id: 'smartphone', kk: 'Смартфон', ru: 'Смартфон' },
    { id: 'scam', kk: 'Қауіпсіздік', ru: 'Защита' },
    {
      id: 'care-map',
      kk: 'Қамқорлық картасы',
      ru: 'Карта заботы',
      title:
        language === 'kk'
          ? 'Қарт адамдарға көмек көрсететін ұйымдар мен еріктілерді картадан табыңыз'
          : 'Найдите на карте организации и волонтёров, помогающих пожилым людям',
      withCareIcon: true,
    },
  ];

  return (
    <div className="bg-[#EFF6FF] border-b border-blue-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Quick Learning Section Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {sectionTabs.map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                title={tab.title}
                onClick={() => onNavigate(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px] ${
                  isActive
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-white text-[#0F294A] border border-blue-200 hover:bg-blue-50'
                }`}
              >
                {tab.withCareIcon && (
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                    <Heart className="w-3 h-3 text-rose-500 fill-current" />
                  </span>
                )}
                <span>{tab[language]}</span>
              </button>
            );
          })}
        </div>

        {/* Elderly Accessibility Controls: Font Enlargement + Language Switch */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center gap-1 bg-white border border-blue-200 rounded-lg p-1"
            role="group"
            aria-label={language === 'kk' ? 'Қаріп өлшемі' : 'Размер текста'}
          >
            <span className="inline-flex items-center gap-1 px-2 text-xs font-semibold text-slate-700 whitespace-nowrap">
              <Type className="w-4 h-4" />
              <span className="hidden sm:inline">
                {language === 'kk' ? 'Қаріп:' : 'Шрифт:'}
              </span>
            </span>
            {fontOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onFontScaleChange(opt.id)}
                aria-label={opt.aria}
                aria-pressed={fontScale === opt.id}
                className={`px-2.5 py-1 rounded-md text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] transition-colors ${
                  fontScale === opt.id
                    ? 'bg-[#0F294A] text-white'
                    : 'text-[#0F294A] hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            className="flex items-center gap-1 bg-white border border-blue-200 rounded-lg p-1"
            role="group"
            aria-label={language === 'kk' ? 'Тіл таңдау' : 'Выбор языка'}
          >
            <Globe className="w-4 h-4 text-slate-600 ml-1.5 mr-0.5 shrink-0" />
            <button
              type="button"
              onClick={() => onLanguageChange('kk')}
              aria-pressed={language === 'kk'}
              className={`px-3 py-1 rounded-md text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] transition-colors ${
                language === 'kk'
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#0F294A] hover:bg-slate-100'
              }`}
            >
              ҚАЗ
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('ru')}
              aria-pressed={language === 'ru'}
              className={`px-3 py-1 rounded-md text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] transition-colors ${
                language === 'ru'
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#0F294A] hover:bg-slate-100'
              }`}
            >
              РУС
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

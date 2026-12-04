import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Language, PageSection } from '../types';

interface HeaderProps {
  language: Language;
  activeSection: PageSection;
  onNavigate: (section: PageSection) => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  activeSection,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ id: PageSection; kk: string; ru: string }> = [
    { id: 'home', kk: 'Басты бет', ru: 'Главная' },
    { id: 'kaspi', kk: 'Kaspi және қызметтер', ru: 'Kaspi и сервисы' },
    { id: 'scam', kk: 'Алаяқтардан қорғану', ru: 'Защита от мошенников' },
    { id: 'rights', kk: 'Құқықтарым және жеңілдіктерім', ru: 'Мои права и льготы' },
    { id: 'learning', kk: 'Менің оқуым', ru: 'Мое обучение' },
  ];

  const isLessonActive =
    activeSection === 'kaspi' ||
    activeSection === 'egov' ||
    activeSection === 'health' ||
    activeSection === 'smartphone' ||
    activeSection === 'care-map';

  const handleSelect = (id: PageSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4 xl:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
        >
          QAMQOR AI
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label={language === 'kk' ? 'Негізгі мәзір' : 'Главное меню'}
          className="hidden lg:flex items-center gap-4 xl:gap-6"
        >
          {navItems.map((item) => {
            const active =
              item.id === activeSection ||
              (item.id === 'kaspi' && isLessonActive);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#15803D] text-[#0F294A]'
                    : 'border-transparent text-slate-700 hover:text-[#0F294A] hover:border-slate-300'
                }`}
              >
                {item[language]}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA button (+ mobile drawer trigger on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('ai')}
            className="px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[44px]"
          >
            {language === 'kk' ? 'AI көмекші' : 'AI помощник'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={language === 'kk' ? 'Мәзірді ашу' : 'Открыть меню'}
            className="lg:hidden p-2.5 rounded-xl border border-slate-300 text-[#0F294A] hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const active =
              item.id === activeSection ||
              (item.id === 'kaspi' && isLessonActive);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-base transition-colors cursor-pointer min-h-[48px] ${
                  active
                    ? 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
                    : 'text-[#0F294A] hover:bg-slate-50'
                }`}
              >
                {item[language]}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSelect('egov')}
              className="px-3 py-3 rounded-xl bg-[#EFF6FF] text-[#0F294A] font-semibold text-sm cursor-pointer min-h-[44px]"
            >
              eGov.kz
            </button>
            <button
              type="button"
              onClick={() => handleSelect('health')}
              className="px-3 py-3 rounded-xl bg-[#EFF6FF] text-[#0F294A] font-semibold text-sm cursor-pointer min-h-[44px]"
            >
              {language === 'kk' ? 'Дәрігерге жазылу' : 'К врачу'}
            </button>
            <button
              type="button"
              onClick={() => handleSelect('smartphone')}
              className="px-3 py-3 rounded-xl bg-[#EFF6FF] text-[#0F294A] font-semibold text-sm cursor-pointer min-h-[44px]"
            >
              {language === 'kk' ? 'Смартфон' : 'Смартфон'}
            </button>
            <button
              type="button"
              onClick={() => handleSelect('care-map')}
              className="px-3 py-3 rounded-xl bg-[#EFF6FF] text-[#0F294A] font-semibold text-sm cursor-pointer min-h-[44px]"
            >
              {language === 'kk' ? 'Қамқорлық картасы' : 'Карта заботы'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

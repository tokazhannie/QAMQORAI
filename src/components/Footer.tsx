import React from 'react';
import { ShieldAlert, ExternalLink } from 'lucide-react';
import { Language, PageSection } from '../types';

interface FooterProps {
  language: Language;
  onNavigate: (section: PageSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onNavigate }) => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Safety & Educational Disclaimer */}
        <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start gap-4">
          <ShieldAlert className="w-7 h-7 text-[#0F294A] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-[#0F294A] text-base">
              {language === 'kk'
                ? 'Маңызды қауіпсіздік ескертпесі'
                : 'Важное напоминание о безопасности'}
            </p>
            <p className="text-slate-700 text-sm leading-relaxed">
              {language === 'kk'
                ? 'QAMQOR AI — тек үйретуші және бағыттаушы цифрлық көмекші. Біз нақты банк операцияларын жасамаймыз, ресми мемлекеттік орган емеспіз және ешқашан PIN-код, құпиясөз, SMS растау коды немесе толық карта деректерін сұрамаймыз.'
                : 'QAMQOR AI — образовательный цифровой помощник. Мы не проводим реальные банковские операции, не являемся государственным органом и никогда не запрашиваем ПИН-коды, пароли, SMS-коды или полные данные карт.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
          <div>
            <p className="font-display font-bold text-lg text-[#0F294A]">
              QAMQOR AI
            </p>
            <p className="text-sm text-slate-600 mt-2">
              {language === 'kk'
                ? '«Цифрлық әлемде сіз жалғыз емессіз!»'
                : '«В цифровом мире вы не одни!»'}
            </p>
          </div>

          <div>
            <p className="font-semibold text-sm text-[#0F294A] mb-3">
              {language === 'kk' ? 'Оқу бөлімдері' : 'Разделы обучения'}
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <button
                type="button"
                onClick={() => onNavigate('kaspi')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'Kaspi үйрену' : 'Уроки Kaspi'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('egov')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'eGov үйрену' : 'Уроки eGov'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('health')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'Дәрігерге жазылу' : 'Запись к врачу'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('smartphone')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'Смартфон' : 'Смартфон'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scam')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'Алаяқтардан қорған' : 'Защита'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('learning')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'Менің оқуым' : 'Мое обучение'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rights')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'Құқықтарым мен жеңілдіктерім' : 'Мои права и льготы'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('care-map')}
                className="text-left text-slate-700 hover:text-[#15803D] font-medium cursor-pointer"
              >
                {language === 'kk' ? 'Қамқорлық картасы' : 'Карта заботы'}
              </button>
            </div>
          </div>

          <div>
            <p className="font-semibold text-sm text-[#0F294A] mb-3">
              {language === 'kk' ? 'Ресми ресурстар' : 'Официальные ресурсы'}
            </p>
            <div className="space-y-2 text-sm">
              <a
                href="https://egov.kz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0F294A] hover:text-[#15803D] font-medium"
              >
                <span>egov.kz — {language === 'kk' ? 'Электронды үкімет' : 'Электронное правительство'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <br />
              <a
                href="https://kaspi.kz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0F294A] hover:text-[#15803D] font-medium"
              >
                <span>kaspi.kz — {language === 'kk' ? 'Ресми банк сайты' : 'Официальный сайт банка'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <br />
              <a
                href="https://adilet.zan.kz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0F294A] hover:text-[#15803D] font-medium"
              >
                <span>adilet.zan.kz — {language === 'kk' ? 'ҚР Заңнама базасы' : 'База законов РК'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <br />
              <a
                href="https://www.gov.kz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0F294A] hover:text-[#15803D] font-medium"
              >
                <span>gov.kz — {language === 'kk' ? 'Мемлекеттік органдар' : 'Государственные органы'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

import React from 'react';
import { Language } from '../types';

export const KaspiIllustration: React.FC<{ language: Language }> = ({ language }) => (
  <div className="w-full h-44 bg-[#EFF6FF] rounded-xl border border-blue-200 flex items-center justify-center p-4">
    <div className="w-40 bg-white rounded-2xl border-2 border-[#0F294A] p-3 shadow-sm">
      <div className="flex items-center justify-between text-[11px] font-bold text-[#0F294A] pb-2 border-b border-slate-100">
        <span>Kaspi · Оқу</span>
        <span className="text-[#15803D]">✓</span>
      </div>
      <div className="mt-2.5 bg-emerald-50 border border-emerald-200 rounded-lg p-2 text-center">
        <div className="w-7 h-7 mx-auto rounded-full bg-[#15803D] text-white flex items-center justify-center text-sm font-bold mb-1">
          ✓
        </div>
        <p className="text-xs font-bold text-[#0F294A]">
          {language === 'kk' ? 'Төлем өтті' : 'Оплата прошла'}
        </p>
        <p className="text-[11px] font-mono tabular-nums text-slate-600">5 000 ₸</p>
      </div>
    </div>
  </div>
);

export const EgovIllustration: React.FC<{ language: Language }> = ({ language }) => (
  <div className="w-full h-44 bg-[#EFF6FF] rounded-xl border border-blue-200 flex items-center justify-center p-4">
    <div className="w-48 bg-white rounded-2xl border-2 border-[#0F294A] p-3.5 shadow-sm space-y-2">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-[#0F294A] text-white flex items-center justify-center text-xs font-bold">
          KZ
        </div>
        <span className="text-xs font-bold text-[#0F294A]">eGov Mobile</span>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
        <p className="text-xs font-bold text-[#0F294A]">
          {language === 'kk' ? 'Цифрлық құжат' : 'Цифровой документ'}
        </p>
        <p className="text-[11px] text-slate-600 mt-0.5">
          {language === 'kk' ? 'Жеке куәлік · Анықтама' : 'Удостоверение · Справка'}
        </p>
      </div>
    </div>
  </div>
);

export const HealthIllustration: React.FC<{ language: Language }> = ({ language }) => (
  <div className="w-full h-44 bg-[#EFF6FF] rounded-xl border border-blue-200 flex items-center justify-center p-4">
    <div className="w-48 bg-white rounded-2xl border-2 border-[#0F294A] p-3.5 shadow-sm space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#0F294A]">
          {language === 'kk' ? 'Емхана' : 'Поликлиника'}
        </span>
        <span className="text-xs font-bold text-[#15803D]">10:30</span>
      </div>
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2">
        <p className="text-xs font-bold text-[#0F294A]">
          {language === 'kk' ? 'Дәрігерге жазылу' : 'Запись к врачу'}
        </p>
        <p className="text-[11px] text-slate-600 mt-0.5">
          {language === 'kk' ? 'Терапевт · №214 каб.' : 'Терапевт · каб. №214'}
        </p>
      </div>
    </div>
  </div>
);

export const SafetyIllustration: React.FC<{ language: Language }> = ({ language }) => (
  <div className="w-full h-44 bg-[#EFF6FF] rounded-xl border border-blue-200 flex items-center justify-center p-4">
    <div className="w-48 bg-white rounded-2xl border-2 border-[#0F294A] p-3.5 shadow-sm space-y-2">
      <div className="flex items-center gap-2 text-[#B91C1C]">
        <span className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-xs font-bold">
          !
        </span>
        <span className="text-xs font-bold">
          {language === 'kk' ? 'Күдікті SMS тоқтатылды' : 'Подозрительное SMS'}
        </span>
      </div>
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2">
        <p className="text-xs font-bold text-[#15803D]">
          {language === 'kk' ? 'SMS кодты ешкімге бермеңіз!' : 'Не давайте SMS-код никому!'}
        </p>
      </div>
    </div>
  </div>
);

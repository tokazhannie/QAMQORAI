import React, { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Landmark,
  MapPin,
  Users,
} from 'lucide-react';
import { EGOV_SERVICES } from '../data/egovAndScamData';
import { Language, LearningProgressState } from '../types';

interface EgovLearningSectionProps {
  language: Language;
  progress: LearningProgressState;
  onLessonComplete: (id: string) => void;
  onAskAi: (question: string) => void;
}

export const EgovLearningSection: React.FC<EgovLearningSectionProps> = ({
  language,
  progress,
  onLessonComplete,
  onAskAi,
}) => {
  const [selectedId, setSelectedId] = useState(EGOV_SERVICES[0].id);
  const service =
    EGOV_SERVICES.find((s) => s.id === selectedId) ?? EGOV_SERVICES[0];
  const isCompleted = progress.completedLessonIds.includes(service.id);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
            <Landmark className="w-6 h-6 text-[#0F294A]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {language === 'kk' ? '«eGov-ты үйренемін»' : '«Изучаю eGov.kz»'}
            </h1>
            <p className="text-slate-700 text-base leading-relaxed">
              {language === 'kk'
                ? 'Мемлекеттік қызметтерді үйден шықпай, ресми порталдар арқылы алу жолын қарапайым тілде түсіндіреміз.'
                : 'Объясняем простыми словами, как получать официальные государственные услуги из дома.'}
            </p>
          </div>
        </div>
      </div>

      {/* Topic Selector */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-3">
        <p className="text-sm font-bold text-[#0F294A]">
          {language === 'kk'
            ? 'Мемлекеттік қызмет түрін таңдаңыз:'
            : 'Выберите государственную услугу:'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {EGOV_SERVICES.map((item, idx) => {
            const done = progress.completedLessonIds.includes(item.id);
            const active = item.id === service.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer min-h-[58px] flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#0F294A] text-white border-[#0F294A]'
                    : 'bg-[#FAF9F6] hover:bg-[#EFF6FF] text-[#0F294A] border-slate-200'
                }`}
              >
                <span className="font-bold text-sm sm:text-base">
                  {idx + 1}. {item.title[language]}
                </span>
                {done && (
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      active ? 'text-emerald-300' : 'text-[#15803D]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5-Part Official Guide Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 className="font-display text-2xl font-bold text-[#0F294A]">
            {service.title[language]}
          </h2>
          <a
            href={service.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-sm whitespace-nowrap min-h-[46px]"
          >
            <span>{service.officialLabel[language]}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* 1. What it is / 2. Who can use / 3. Where to access */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 space-y-2">
            <p className="text-sm font-bold text-[#0F294A]">
              {language === 'kk' ? '1. Бұл не?' : '1. Что это такое?'}
            </p>
            <p className="text-sm text-slate-800 leading-relaxed">
              {service.whatItIs[language]}
            </p>
          </div>

          <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0F294A]" />
              <p className="text-sm font-bold text-[#0F294A]">
                {language === 'kk' ? '2. Кім пайдалана алады?' : '2. Кто может получить?'}
              </p>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {service.whoCanUse[language]}
            </p>
          </div>

          <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#0F294A]" />
              <p className="text-sm font-bold text-[#0F294A]">
                {language === 'kk' ? '3. Қайдан алуға болады?' : '3. Где получить?'}
              </p>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {service.whereToAccess[language]}
            </p>
          </div>
        </div>

        {/* Verification / EDS notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
          <KeyRound className="w-6 h-6 text-amber-900 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-950">
              {language === 'kk'
                ? 'Авторизация және растау (ЭЦҚ / SMS / QR)'
                : 'Авторизация и подтверждение (ЭЦП / SMS / QR)'}
            </p>
            <p className="text-sm text-amber-950 leading-relaxed">
              {service.authRequirement[language]}
            </p>
          </div>
        </div>

        {/* 4. Step-by-step instructions */}
        <div className="space-y-3">
          <h3 className="font-display text-xl font-bold text-[#0F294A]">
            {language === 'kk'
              ? '4. Қадамдық нұсқаулық'
              : '4. Пошаговая инструкция'}
          </h3>
          <div className="space-y-2.5">
            {service.steps.map((step, i) => (
              <div
                key={i}
                className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-4 text-base text-[#0F294A] leading-relaxed"
              >
                {step[language]}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onLessonComplete(service.id)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[52px]"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {isCompleted
                  ? language === 'kk'
                    ? 'Түсіндім (Аяқталды)'
                    : 'Понятно (Пройдено)'
                  : language === 'kk'
                  ? 'Түсіндім'
                  : 'Понятно'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onAskAi(
                  language === 'kk'
                    ? `eGov арқылы «${service.title.kk}» қызметін қалай аламын? Өте қарапайым түсіндіріп беріңізші.`
                    : `Как получить услугу «${service.title.ru}» через eGov? Объясните простыми шагами.`
                )
              }
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] font-bold text-base cursor-pointer min-h-[52px]"
            >
              <Bot className="w-5 h-5 text-[#15803D]" />
              <span>
                {language === 'kk'
                  ? 'AI көмекшіден сұрау'
                  : 'Спросить AI-помощника'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

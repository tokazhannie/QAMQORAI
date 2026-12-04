import React from 'react';
import { ExternalLink, HeartPulse, ShieldAlert } from 'lucide-react';
import { HEALTH_LESSONS } from '../data/egovAndScamData';
import { Language, LearningProgressState } from '../types';
import { InteractiveLessonRunner } from './InteractiveLessonRunner';

interface HealthSectionProps {
  language: Language;
  progress: LearningProgressState;
  onLessonStart: (id: string) => void;
  onLessonComplete: (id: string) => void;
  onToggleDifficult: (id: string) => void;
  onAskAi: (question: string) => void;
}

export const HealthSection: React.FC<HealthSectionProps> = ({
  language,
  progress,
  onLessonStart,
  onLessonComplete,
  onToggleDifficult,
  onAskAi,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
              <HeartPulse className="w-6 h-6 text-[#0F294A]" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
                {language === 'kk'
                  ? '«Дәрігерге онлайн жазылу»'
                  : '«Онлайн-запись к врачу»'}
              </h1>
              <p className="text-slate-700 text-base leading-relaxed">
                {language === 'kk'
                  ? 'Өз емханаңызды табу, кезексіз дәрігерге жазылу және қабылдау уақытын тексеру сабақтары.'
                  : 'Уроки о том, как найти свою поликлинику, записаться к врачу из дома и проверить талон.'}
              </p>
            </div>
          </div>

          <a
            href="https://damumed.kz"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-sm whitespace-nowrap shrink-0 min-h-[46px]"
          >
            <span>
              {language === 'kk' ? 'Damumed ресми сайты' : 'Официальный сайт Damumed'}
            </span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-[#0F294A] shrink-0 mt-0.5" />
          <p className="text-sm font-semibold text-[#0F294A]">
            {language === 'kk'
              ? 'Құпиялылық: QAMQOR AI сіздің медициналық деректеріңізді немесе диагнозыңызды жинамайды және нақты емханаға тікелей жазбайды — тек жазылу тәртібін үйретеді.'
              : 'Конфиденциальность: QAMQOR AI не собирает ваши медицинские данные и не заменяет регистратуру поликлиники — это наглядное обучение.'}
          </p>
        </div>
      </div>

      <InteractiveLessonRunner
        lessons={HEALTH_LESSONS}
        language={language}
        progress={progress}
        onLessonStart={onLessonStart}
        onLessonComplete={onLessonComplete}
        onToggleDifficult={onToggleDifficult}
        onAskAi={onAskAi}
      />
    </div>
  );
};

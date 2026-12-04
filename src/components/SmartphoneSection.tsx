import React from 'react';
import { Smartphone } from 'lucide-react';
import { SMARTPHONE_LESSONS } from '../data/smartphoneLessons';
import { Language, LearningProgressState } from '../types';
import { InteractiveLessonRunner } from './InteractiveLessonRunner';

interface SmartphoneSectionProps {
  language: Language;
  progress: LearningProgressState;
  onLessonStart: (id: string) => void;
  onLessonComplete: (id: string) => void;
  onToggleDifficult: (id: string) => void;
  onAskAi: (question: string) => void;
}

export const SmartphoneSection: React.FC<SmartphoneSectionProps> = ({
  language,
  progress,
  onLessonStart,
  onLessonComplete,
  onToggleDifficult,
  onAskAi,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
          <Smartphone className="w-6 h-6 text-[#0F294A]" />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
            {language === 'kk'
              ? '«Смартфонды үйренемін»'
              : '«Учусь пользоваться смартфоном»'}
          </h1>
          <p className="text-slate-700 text-base leading-relaxed">
            {language === 'kk'
              ? 'Қаріпті үлкейту, Wi-Fi қосу, WhatsApp хабарламасы мен дауыстық хат жіберу сияқты күнделікті машықтарды меңгеріңіз.'
              : 'Освойте важные навыки работы со смартфоном: крупный шрифт, Wi-Fi, фото, WhatsApp и голосовые сообщения.'}
          </p>
        </div>
      </div>

      <InteractiveLessonRunner
        lessons={SMARTPHONE_LESSONS}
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

import React from 'react';
import { ShieldAlert, Wallet } from 'lucide-react';
import { KASPI_LESSONS } from '../data/kaspiLessons';
import { Language, LearningProgressState } from '../types';
import { InteractiveLessonRunner } from './InteractiveLessonRunner';

interface KaspiLearningSectionProps {
  language: Language;
  progress: LearningProgressState;
  onLessonStart: (id: string) => void;
  onLessonComplete: (id: string) => void;
  onToggleDifficult: (id: string) => void;
  onAskAi: (question: string) => void;
}

export const KaspiLearningSection: React.FC<KaspiLearningSectionProps> = ({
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
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6 text-[#0F294A]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {language === 'kk' ? '«Kaspi-ді үйренемін»' : '«Изучаю Kaspi»'}
            </h1>
            <p className="text-slate-700 text-base leading-relaxed">
              {language === 'kk'
                ? 'Ақша аудару, QR төлем, баланс тексеру және коммуналдық төлемдерді қадамдап жаттығыңыз.'
                : 'Потренируйтесь делать переводы, оплачивать по QR, проверять баланс и оплачивать коммуналку шаг за шагом.'}
            </p>
          </div>
        </div>

        <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-[#0F294A] shrink-0 mt-0.5" />
          <p className="text-sm font-semibold text-[#0F294A]">
            {language === 'kk'
              ? 'Маңызды: Бұл — тек оқу тренажері. Нақты банк шотына қосылмайды, нақты ақша аударылмайды және ешқашан PIN-код, құпиясөз немесе SMS-код сұрамайды.'
              : 'Важно: это только учебный тренажер. Он не подключается к реальному счету, не проводит платежи и никогда не запрашивает ПИН-код, пароль или SMS-код.'}
          </p>
        </div>
      </div>

      <InteractiveLessonRunner
        lessons={KASPI_LESSONS}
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

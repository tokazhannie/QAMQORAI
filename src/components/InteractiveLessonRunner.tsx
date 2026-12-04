import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronLeft,
  HelpCircle,
  QrCode,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { InteractiveLesson, Language, LearningProgressState } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

interface InteractiveLessonRunnerProps {
  lessons: InteractiveLesson[];
  language: Language;
  progress: LearningProgressState;
  onLessonStart: (lessonId: string) => void;
  onLessonComplete: (lessonId: string) => void;
  onToggleDifficult: (lessonId: string) => void;
  onAskAi: (question: string) => void;
}

export const InteractiveLessonRunner: React.FC<InteractiveLessonRunnerProps> = ({
  lessons,
  language,
  progress,
  onLessonStart,
  onLessonComplete,
  onToggleDifficult,
  onAskAi,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessons[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [showSimpler, setShowSimpler] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const activeLesson =
    lessons.find((l) => l.id === selectedLessonId) ?? lessons[0];
  const currentStep = activeLesson.steps[stepIndex] ?? activeLesson.steps[0];
  const isCompleted = progress.completedLessonIds.includes(activeLesson.id);
  const isDifficult = progress.difficultLessonIds.includes(activeLesson.id);
  const isLastStep = stepIndex >= activeLesson.steps.length - 1;

  useEffect(() => {
    onLessonStart(activeLesson.id);
    setJustCompleted(false);
  }, [activeLesson.id, onLessonStart]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleSelectLesson = (id: string) => {
    stopSpeaking();
    setSelectedLessonId(id);
    setStepIndex(0);
    setShowSimpler(false);
    setJustCompleted(false);
  };

  const handleNextStep = () => {
    stopSpeaking();
    if (!isLastStep) {
      setStepIndex((prev) => prev + 1);
      setShowSimpler(false);
    }
  };

  const handlePrevStep = () => {
    stopSpeaking();
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
      setShowSimpler(false);
    }
  };

  const handleMarkUnderstood = () => {
    stopSpeaking();
    onLessonComplete(activeLesson.id);
    setJustCompleted(true);
  };

  const headerBgMap = {
    emerald: 'bg-[#15803D]',
    navy: 'bg-[#0F294A]',
    sky: 'bg-[#0284C7]',
    slate: 'bg-slate-800',
  };

  return (
    <div className="space-y-6">
      {/* Lesson Topic Picker */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-3">
        <p className="text-sm font-bold text-[#0F294A]">
          {language === 'kk' ? 'Сабақты таңдаңыз:' : 'Выберите урок:'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {lessons.map((lesson, idx) => {
            const done = progress.completedLessonIds.includes(lesson.id);
            const active = lesson.id === activeLesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleSelectLesson(lesson.id)}
                className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer min-h-[60px] flex items-center justify-between gap-3 ${
                  active
                    ? 'bg-[#0F294A] text-white border-[#0F294A]'
                    : 'bg-[#FAF9F6] hover:bg-[#EFF6FF] text-[#0F294A] border-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-base truncate">
                    {idx + 1}. {lesson.title[language]}
                  </p>
                  <p
                    className={`text-xs font-mono tabular-nums mt-0.5 ${
                      active ? 'text-blue-100' : 'text-slate-600'
                    }`}
                  >
                    {lesson.steps.length}{' '}
                    {language === 'kk' ? 'қадам' : 'шага'} · {lesson.durationMinutes}{' '}
                    {language === 'kk' ? 'мин' : 'мин'}
                  </p>
                </div>
                {done && (
                  <CheckCircle2
                    className={`w-6 h-6 shrink-0 ${
                      active ? 'text-emerald-300' : 'text-[#15803D]'
                    }`}
                    aria-label={language === 'kk' ? 'Оқылды' : 'Пройдено'}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout: Smartphone Mockup (Left) + Instructions & Controls (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Smartphone Mockup */}
        <div className="lg:col-span-5 bg-[#EFF6FF] border border-blue-200 rounded-3xl p-6 flex flex-col items-center space-y-4">
          <div className="text-center space-y-1">
            <p className="text-xs font-bold text-[#0F294A]">
              {language === 'kk'
                ? 'Оқу телефоны · Үлгі экран'
                : 'Учебный телефон · Пример экрана'}
            </p>
            <p className="text-sm text-slate-700">
              {language === 'kk'
                ? 'Жасыл жиекпен белгіленген түймені басып көріңіз'
                : 'Нажмите на кнопку с зеленой рамкой'}
            </p>
          </div>

          {/* Phone Frame */}
          <div className="w-full max-w-[310px] bg-white border-4 border-[#0F294A] rounded-[2rem] overflow-hidden shadow-md">
            <div className="bg-[#0F294A] py-2 px-4 flex items-center justify-center">
              <div className="w-16 h-1.5 rounded-full bg-slate-500" />
            </div>

            <div
              className={`${
                headerBgMap[currentStep.mockup.appHeaderColor]
              } text-white px-4 py-3`}
            >
              <p className="font-bold text-sm truncate">
                {currentStep.mockup.screenTitle[language]}
              </p>
            </div>

            <div className="p-4 space-y-3 bg-[#FAF9F6] min-h-[250px]">
              {currentStep.mockup.elements.map((el) => {
                const isTarget = el.id === currentStep.mockup.highlightTarget;

                if (el.kind === 'qr') {
                  return (
                    <div
                      key={el.id}
                      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center gap-2"
                    >
                      <QrCode className="w-16 h-16 text-[#0F294A]" />
                      <p className="text-xs font-bold text-[#0F294A]">
                        {el.label[language]}
                      </p>
                    </div>
                  );
                }

                if (el.kind === 'badge') {
                  return (
                    <div
                      key={el.id}
                      className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#0F294A]"
                    >
                      {el.label[language]}
                    </div>
                  );
                }

                if (el.kind === 'input') {
                  return (
                    <div
                      key={el.id}
                      onClick={isTarget ? handleNextStep : undefined}
                      className={`rounded-xl px-3.5 py-3 text-sm font-semibold bg-white border-2 transition-all ${
                        isTarget
                          ? 'border-[#15803D] ring-4 ring-emerald-200 text-[#0F294A] cursor-pointer'
                          : 'border-slate-300 text-slate-700'
                      }`}
                    >
                      {el.label[language]}
                    </div>
                  );
                }

                if (el.kind === 'card' && !isTarget) {
                  return (
                    <div
                      key={el.id}
                      className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-700">
                          {el.label[language]}
                        </p>
                        {el.sublabel && (
                          <p className="text-xs text-slate-500">
                            {el.sublabel[language]}
                          </p>
                        )}
                      </div>
                      {el.value && (
                        <span className="font-mono tabular-nums text-sm font-bold text-[#0F294A]">
                          {el.value}
                        </span>
                      )}
                    </div>
                  );
                }

                return (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => {
                      if (isTarget) {
                        if (isLastStep) {
                          handleMarkUnderstood();
                        } else {
                          handleNextStep();
                        }
                      }
                    }}
                    className={`w-full text-left rounded-xl p-3.5 font-bold text-sm transition-all flex items-center justify-between gap-2 min-h-[48px] ${
                      isTarget
                        ? 'bg-[#15803D] text-white ring-4 ring-emerald-200 cursor-pointer shadow-sm'
                        : 'bg-white border border-slate-200 text-[#0F294A]'
                    }`}
                  >
                    <div>
                      <span>{el.label[language]}</span>
                      {el.sublabel && (
                        <p
                          className={`text-xs font-normal mt-0.5 ${
                            isTarget ? 'text-emerald-100' : 'text-slate-600'
                          }`}
                        >
                          {el.sublabel[language]}
                        </p>
                      )}
                    </div>
                    {el.value ? (
                      <span className="font-mono tabular-nums">{el.value}</span>
                    ) : isTarget ? (
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Zone: Step-by-Step Instructions & Learning Controls */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <p className="text-sm font-bold text-[#15803D] font-mono tabular-nums">
                {language === 'kk'
                  ? `Қадам ${stepIndex + 1} / ${activeLesson.steps.length}`
                  : `Шаг ${stepIndex + 1} из ${activeLesson.steps.length}`}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#0F294A] mt-1">
                {activeLesson.title[language]}
              </h2>
            </div>

            <button
              type="button"
              onClick={() =>
                speakText(
                  `${currentStep.title[language]}. ${currentStep.instruction[language]}`,
                  language
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-bold cursor-pointer min-h-[44px]"
            >
              <Volume2 className="w-4 h-4 text-[#15803D]" />
              <span>{language === 'kk' ? 'Тыңдау' : 'Озвучить'}</span>
            </button>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {currentStep.title[language]}
            </h3>
            <p className="text-lg text-[#0F294A] leading-relaxed bg-[#FAF9F6] border border-slate-200 rounded-2xl p-5">
              {currentStep.instruction[language]}
            </p>

            {showSimpler && (
              <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 space-y-3">
                <p className="text-sm font-bold text-[#0F294A]">
                  {language === 'kk'
                    ? 'Одан да қарапайым түсіндірме:'
                    : 'Объяснение еще проще:'}
                </p>
                <p className="text-base text-slate-800 leading-relaxed">
                  {currentStep.simplerExplanation[language]}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onAskAi(
                      language === 'kk'
                        ? `«${activeLesson.title.kk}» сабағының ${stepIndex + 1}-қадамын маған қарапайым тілде түсіндіріп беріңізші: ${currentStep.instruction.kk}`
                        : `Объясните мне проще шаг ${stepIndex + 1} из урока «${activeLesson.title.ru}»: ${currentStep.instruction.ru}`
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-blue-50 border border-blue-300 text-[#0F294A] text-sm font-bold cursor-pointer min-h-[42px]"
                >
                  <Bot className="w-4 h-4 text-[#15803D]" />
                  <span>
                    {language === 'kk'
                      ? 'AI көмекшіден толығырақ сұрау'
                      : 'Спросить подробнее у AI-помощника'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Primary Action Controls */}
          <div className="flex flex-wrap gap-3 pt-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={handlePrevStep}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-[#0F294A] font-bold text-base cursor-pointer min-h-[52px]"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>{language === 'kk' ? 'Артқа' : 'Назад'}</span>
              </button>
            )}

            {!isLastStep && (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base cursor-pointer min-h-[52px]"
              >
                <span>{language === 'kk' ? 'Келесі қадам' : 'Следующий шаг'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSimpler((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] font-bold text-base cursor-pointer min-h-[52px]"
            >
              <HelpCircle className="w-5 h-5" />
              <span>
                {language === 'kk' ? 'Қайта түсіндір' : 'Объяснить снова'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleMarkUnderstood}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[52px]"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{language === 'kk' ? 'Түсіндім' : 'Понятно'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => onToggleDifficult(activeLesson.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer min-h-[42px] ${
                isDifficult
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {isDifficult
                  ? language === 'kk'
                    ? 'Қайталау тізімінде'
                    : 'В списке для повторения'
                  : language === 'kk'
                  ? 'Қиын болды (кейін қайталаймын)'
                  : 'Было сложно (повторить позже)'}
              </span>
            </button>

            {(justCompleted || isCompleted) && (
              <p className="text-sm font-bold text-[#15803D] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {language === 'kk'
                    ? 'Бұл сабақ «Менің оқуым» бөлімінде аяқталды!'
                    : 'Урок отмечен как пройденный в «Моем обучении»!'}
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

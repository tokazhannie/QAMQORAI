import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  GraduationCap,
  RotateCcw,
} from 'lucide-react';
import { EGOV_SERVICES, HEALTH_LESSONS } from '../data/egovAndScamData';
import { KASPI_LESSONS } from '../data/kaspiLessons';
import { KNOWLEDGE_QUIZ_QUESTIONS } from '../data/mediaAndQuizData';
import { SMARTPHONE_LESSONS } from '../data/smartphoneLessons';
import { Language, LearningProgressState, PageSection } from '../types';

interface MyLearningSectionProps {
  language: Language;
  progress: LearningProgressState;
  onNavigate: (section: PageSection) => void;
  onSaveTestScore: (score: number) => void;
}

interface CatalogLessonItem {
  id: string;
  titleKk: string;
  titleRu: string;
  section: PageSection;
}

export const MyLearningSection: React.FC<MyLearningSectionProps> = ({
  language,
  progress,
  onNavigate,
  onSaveTestScore,
}) => {
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const catalog: CatalogLessonItem[] = [
    ...KASPI_LESSONS.map((l) => ({
      id: l.id,
      titleKk: l.title.kk,
      titleRu: l.title.ru,
      section: 'kaspi' as PageSection,
    })),
    ...EGOV_SERVICES.map((l) => ({
      id: l.id,
      titleKk: l.title.kk,
      titleRu: l.title.ru,
      section: 'egov' as PageSection,
    })),
    ...HEALTH_LESSONS.map((l) => ({
      id: l.id,
      titleKk: l.title.kk,
      titleRu: l.title.ru,
      section: 'health' as PageSection,
    })),
    ...SMARTPHONE_LESSONS.map((l) => ({
      id: l.id,
      titleKk: l.title.kk,
      titleRu: l.title.ru,
      section: 'smartphone' as PageSection,
    })),
  ];

  const completedItems = catalog.filter((item) =>
    progress.completedLessonIds.includes(item.id)
  );
  const unfinishedItems = catalog.filter(
    (item) => !progress.completedLessonIds.includes(item.id)
  );
  const difficultItems = catalog.filter((item) =>
    progress.difficultLessonIds.includes(item.id)
  );

  const percent = Math.round((completedItems.length / catalog.length) * 100);

  const currentQuestion = KNOWLEDGE_QUIZ_QUESTIONS[quizIndex];

  const handleAnswerQuiz = (optIndex: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIndex);
    if (optIndex === currentQuestion.correctIndex) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex < KNOWLEDGE_QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((prev) => prev + 1);
      setSelectedOpt(null);
    } else {
      const finalScore = quizScore;
      setQuizFinished(true);
      onSaveTestScore(finalScore);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="space-y-8">
      {/* Progress Overview */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6 text-[#0F294A]" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
                {language === 'kk' ? '«Менің оқуым»' : '«Мое обучение»'}
              </h1>
              <p className="text-slate-700 text-base mt-1">
                {language === 'kk'
                  ? 'Аяқталған сабақтар мен білім деңгейіңіз осында сақталады.'
                  : 'Здесь сохраняются пройденные уроки и результаты ваших тестов.'}
              </p>
            </div>
          </div>

          <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl px-5 py-3 text-center">
            <p className="font-mono tabular-nums text-2xl font-bold text-[#0F294A]">
              {completedItems.length} / {catalog.length}
            </p>
            <p className="text-xs font-semibold text-slate-700">
              {language === 'kk' ? 'Аяқталған сабақ' : 'Пройдено уроков'}
            </p>
          </div>
        </div>

        {/* Simple Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-bold text-[#0F294A]">
            <span>
              {language === 'kk' ? 'Жалпы оқу үлгерімі' : 'Общий прогресс'}
            </span>
            <span className="font-mono tabular-nums">{percent}%</span>
          </div>
          <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#15803D] transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Difficult Lessons to Repeat */}
      {difficultItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-amber-900" />
            <h2 className="font-display text-xl font-bold text-amber-950">
              {language === 'kk'
                ? 'Қайталауға белгіленген сабақтар'
                : 'Уроки для повторения'}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {difficultItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="bg-white hover:bg-amber-100/50 border border-amber-300 rounded-2xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer min-h-[54px]"
              >
                <span className="font-bold text-[#0F294A]">
                  {language === 'kk' ? item.titleKk : item.titleRu}
                </span>
                <span className="text-sm font-bold text-[#15803D] whitespace-nowrap">
                  {language === 'kk' ? 'Қайталау' : 'Повторить'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Completed & Unfinished Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0F294A]">
            {language === 'kk'
              ? `Аяқталған сабақтар (${completedItems.length})`
              : `Пройденные уроки (${completedItems.length})`}
          </h2>
          {completedItems.length === 0 ? (
            <p className="text-slate-600 text-base">
              {language === 'kk'
                ? 'Әзірге аяқталған сабақ жоқ. Кез келген сабақта «Түсіндім» түймесін бассаңыз, осында қосылады.'
                : 'Пока нет завершенных уроков. Нажмите «Понятно» в любом уроке, чтобы отметить его здесь.'}
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {completedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
                    <span className="font-semibold text-[#0F294A] text-sm sm:text-base">
                      {language === 'kk' ? item.titleKk : item.titleRu}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.section)}
                    className="text-xs font-bold text-[#0F294A] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {language === 'kk' ? 'Қарау' : 'Открыть'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0F294A]">
            {language === 'kk'
              ? `Келесі үйренетін сабақтар (${unfinishedItems.length})`
              : `Оставшиеся уроки (${unfinishedItems.length})`}
          </h2>
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {unfinishedItems.slice(0, 8).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="w-full text-left bg-[#FAF9F6] hover:bg-[#EFF6FF] border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 cursor-pointer min-h-[50px]"
              >
                <span className="font-semibold text-[#0F294A] text-sm sm:text-base">
                  {language === 'kk' ? item.titleKk : item.titleRu}
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-[#15803D] whitespace-nowrap">
                  <span>{language === 'kk' ? 'Жалғастыру' : 'Продолжить'}</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Short Knowledge Test */}
      <section className="bg-[#EFF6FF] border border-blue-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? 'Қысқа білім тексеру тесті'
                : 'Короткий тест для проверки знаний'}
            </h2>
            {progress.knowledgeTestScore !== null && (
              <p className="text-sm font-semibold text-[#15803D] mt-1 font-mono tabular-nums">
                {language === 'kk'
                  ? `Алдыңғы нәтиже: ${progress.knowledgeTestScore} / ${KNOWLEDGE_QUIZ_QUESTIONS.length}`
                  : `Прошлый результат: ${progress.knowledgeTestScore} / ${KNOWLEDGE_QUIZ_QUESTIONS.length}`}
              </p>
            )}
          </div>
          {!quizFinished && (
            <span className="bg-white border border-blue-200 rounded-xl px-4 py-2 font-mono tabular-nums text-sm font-bold text-[#0F294A]">
              {quizIndex + 1} / {KNOWLEDGE_QUIZ_QUESTIONS.length}
            </span>
          )}
        </div>

        {quizFinished ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4">
            <Award className="w-12 h-12 text-[#15803D] mx-auto" />
            <h3 className="font-display text-2xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? `Жарайсыз! Нәтижеңіз: ${quizScore} / ${KNOWLEDGE_QUIZ_QUESTIONS.length}`
                : `Молодец! Ваш результат: ${quizScore} / ${KNOWLEDGE_QUIZ_QUESTIONS.length}`}
            </h3>
            <p className="text-slate-700 text-base">
              {language === 'kk'
                ? 'Сіз цифрлық қауіпсіздік пен негізгі қызметтерді жақсы меңгеріп келесіз.'
                : 'Вы уверенно осваиваете цифровую грамотность и безопасность.'}
            </p>
            <button
              type="button"
              onClick={handleRestartQuiz}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[48px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {language === 'kk' ? 'Тестті қайта тапсыру' : 'Пройти тест снова'}
              </span>
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <p className="text-xs font-bold text-[#15803D]">
              {currentQuestion.topic[language]}
            </p>
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {currentQuestion.question[language]}
            </h3>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                let btnStyle =
                  'bg-[#FAF9F6] hover:bg-[#EFF6FF] border-slate-200 text-[#0F294A]';
                if (selectedOpt !== null) {
                  if (isCorrect) {
                    btnStyle =
                      'bg-emerald-50 border-[#15803D] text-[#0F294A] font-bold';
                  } else if (isSelected) {
                    btnStyle = 'bg-red-50 border-[#B91C1C] text-[#B91C1C]';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedOpt !== null}
                    onClick={() => handleAnswerQuiz(idx)}
                    className={`w-full text-left p-4 rounded-2xl border-2 text-base font-semibold transition-colors cursor-pointer disabled:cursor-default min-h-[54px] ${btnStyle}`}
                  >
                    {opt[language]}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-base font-semibold text-[#0F294A]">
                  {currentQuestion.explanation[language]}
                </p>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base shrink-0 cursor-pointer min-h-[48px]"
                >
                  {quizIndex < KNOWLEDGE_QUIZ_QUESTIONS.length - 1
                    ? language === 'kk'
                      ? 'Келесі сұрақ'
                      : 'Следующий вопрос'
                    : language === 'kk'
                    ? 'Нәтижені көру'
                    : 'Показать результат'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

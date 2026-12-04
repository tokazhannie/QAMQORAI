import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  GraduationCap,
  HeartPulse,
  Landmark,
  Scale,
  Send,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { Language, LearningProgressState, PageSection } from '../types';
import {
  EgovIllustration,
  HealthIllustration,
  KaspiIllustration,
  SafetyIllustration,
} from './ServiceCardIllustrations';

interface HomeSectionProps {
  language: Language;
  progress: LearningProgressState;
  totalLessonsCount: number;
  onNavigate: (section: PageSection) => void;
  onAskAi: (question: string) => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  language,
  progress,
  totalLessonsCount,
  onNavigate,
  onAskAi,
}) => {
  const [quickQuestion, setQuickQuestion] = useState('');
  const [imgError, setImgError] = useState(false);

  const quickExamples = [
    {
      kk: 'Kaspi арқылы балама қалай ақша жіберемін?',
      ru: 'Как перевести деньги сыну через Kaspi?',
    },
    {
      kk: 'Дәрігерге үйден шықпай қалай жазыламын?',
      ru: 'Как записаться к врачу не выходя из дома?',
    },
    {
      kk: 'eGov арқылы анықтаманы қалай аламын?',
      ru: 'Как получить справку через eGov?',
    },
    {
      kk: 'Маған банк қызметкерімін деп хабарласты. Не істеймін?',
      ru: 'Мне позвонили якобы из банка. Что делать?',
    },
  ];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuestion.trim();
    if (!trimmed) {
      onNavigate('ai');
      return;
    }
    onAskAi(trimmed);
  };

  const serviceCards = [
    {
      id: 'kaspi' as PageSection,
      icon: Wallet,
      title: {
        kk: 'Kaspi және банк қызметтері',
        ru: 'Kaspi и банковские услуги',
      },
      desc: {
        kk: 'Ақша аудару, QR төлем, баланс және коммуналдық төлемдерді қадамдап үйрену.',
        ru: 'Переводы, оплата по QR, проверка баланса и коммунальные платежи шаг за шагом.',
      },
      cta: { kk: 'Сабақты бастау', ru: 'Начать обучение' },
      illustration: <KaspiIllustration language={language} />,
    },
    {
      id: 'egov' as PageSection,
      icon: Landmark,
      title: {
        kk: 'eGov және мемлекеттік қызметтер',
        ru: 'eGov и государственные услуги',
      },
      desc: {
        kk: 'Анықтамалар, цифрлық құжаттар, зейнетақы мәліметтері және ресми сілтемелер.',
        ru: 'Справки, цифровые документы, данные о пенсии и официальные ссылки.',
      },
      cta: { kk: 'Нұсқаулықты ашу', ru: 'Открыть гид' },
      illustration: <EgovIllustration language={language} />,
    },
    {
      id: 'health' as PageSection,
      icon: HeartPulse,
      title: {
        kk: 'Денсаулық және онлайн тіркелу',
        ru: 'Здоровье и онлайн-запись',
      },
      desc: {
        kk: 'Емхананы табу, дәрігерге үйден шықпай жазылу және қабылдау уақытын тексеру.',
        ru: 'Поиск поликлиники, запись к врачу из дома и проверка времени приема.',
      },
      cta: { kk: 'Үйренуді бастау', ru: 'Перейти к урокам' },
      illustration: <HealthIllustration language={language} />,
    },
    {
      id: 'scam' as PageSection,
      icon: ShieldCheck,
      title: {
        kk: 'Интернет қауіпсіздігі',
        ru: 'Интернет-безопасность',
      },
      desc: {
        kk: 'Жалған қоңырау мен SMS-ті ажырату, «Бұл — алаяқтық па?» жаттығуы.',
        ru: 'Как распознать ложные звонки и SMS, тренажер «Это мошенничество?».',
      },
      cta: { kk: 'Өзіңді тексеру', ru: 'Проверить себя' },
      illustration: <SafetyIllustration language={language} />,
    },
  ];

  return (
    <div className="space-y-14">
      {/* Hero Section */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-sm font-semibold text-[#15803D]">
              {language === 'kk'
                ? 'Егде жастағы азаматтарға арналған цифрлық көмекші'
                : 'Цифровой помощник для старшего поколения Казахстана'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-tight text-[#0F294A]">
              {language === 'kk'
                ? '«Цифрлық әлемде сіз жалғыз емессіз!»'
                : '«В цифровом мире вы не одни!»'}
            </h1>
            <p className="text-lg text-slate-700 max-w-2xl leading-relaxed">
              {language === 'kk'
                ? 'QAMQOR AI — күнделікті цифрлық қызметтерді пайдалануға көмектесетін ақылды көмекшіңіз.'
                : 'QAMQOR AI — ваш понятный помощник для уверенного пользования повседневными цифровыми сервисами.'}
            </p>

            {/* 4 Main Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base transition-colors cursor-pointer min-h-[54px] whitespace-nowrap"
              >
                <Bot className="w-5 h-5 shrink-0" />
                <span>
                  {language === 'kk' ? 'AI көмекшіден сұрау' : 'Спросить AI-помощника'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('kaspi')}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base transition-colors cursor-pointer min-h-[54px] whitespace-nowrap"
              >
                <BookOpen className="w-5 h-5 shrink-0" />
                <span>
                  {language === 'kk' ? 'Қызметтерді үйрену' : 'Изучить сервисы'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('scam')}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-blue-100 text-[#0F294A] border border-blue-200 font-bold text-base transition-colors cursor-pointer min-h-[54px] whitespace-nowrap"
              >
                <ShieldCheck className="w-5 h-5 shrink-0 text-[#0F294A]" />
                <span>
                  {language === 'kk' ? 'Алаяқтардан қорғану' : 'Защита от мошенников'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('rights')}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-blue-100 text-[#0F294A] border border-blue-200 font-bold text-base transition-colors cursor-pointer min-h-[54px] text-center leading-snug"
              >
                <Scale className="w-5 h-5 shrink-0 text-[#0F294A]" />
                <span>
                  {language === 'kk'
                    ? 'Құқықтарым және жеңілдіктерім'
                    : 'Мои права и льготы'}
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            {!imgError ? (
              <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 bg-[#EFF6FF]">
                <img
                  src="/src/assets/images/hero_elderly_kazakh_smartphone_1796387928182.jpg"
                  alt={
                    language === 'kk'
                      ? 'Смартфонды бірге үйреніп отырған ата мен әже'
                      : 'Бабушка и дедушка с улыбкой пользуются смартфоном'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="h-full min-h-[260px] rounded-2xl border border-blue-200 bg-[#EFF6FF] flex flex-col items-center justify-center p-6 text-center space-y-3">
                <Smartphone className="w-14 h-14 text-[#0F294A]" />
                <p className="font-display font-bold text-lg text-[#0F294A]">
                  QAMQOR AI
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Prominent AI Assistant Widget */}
      <section className="bg-[#EFF6FF] border border-blue-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {language === 'kk' ? 'QAMQOR AI көмекшісі' : 'Помощник QAMQOR AI'}
            </h2>
            <p className="text-slate-700 text-base">
              {language === 'kk'
                ? 'Кез келген сұрақты қарапайым сөзбен жазыңыз — қадамдап түсіндіріп беремін.'
                : 'Напишите любой вопрос простыми словами — я объясню все шаг за шагом.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="home-ai-input" className="sr-only">
            {language === 'kk' ? 'Сұрағыңызды жазыңыз' : 'Введите ваш вопрос'}
          </label>
          <input
            id="home-ai-input"
            type="text"
            value={quickQuestion}
            onChange={(e) => setQuickQuestion(e.target.value)}
            placeholder={
              language === 'kk'
                ? 'Мысалы: Коммуналдық төлемді қалай төлеймін?'
                : 'Например: Как оплатить коммунальные услуги?'
            }
            className="flex-1 px-5 py-3.5 rounded-2xl bg-white border border-blue-300 text-[#0F294A] placeholder:text-slate-500 text-base min-h-[54px]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[54px] whitespace-nowrap shrink-0"
          >
            <Send className="w-5 h-5" />
            <span>{language === 'kk' ? 'Жауап алу' : 'Получить ответ'}</span>
          </button>
        </form>

        <div className="space-y-2.5">
          <p className="text-sm font-semibold text-[#0F294A]">
            {language === 'kk' ? 'Жиі қойылатын сұрақтар:' : 'Частые вопросы:'}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {quickExamples.map((q) => (
              <button
                key={q.kk}
                type="button"
                onClick={() => onAskAi(q[language])}
                className="text-left px-4 py-2.5 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-[#0F294A] text-sm font-semibold transition-colors cursor-pointer min-h-[44px]"
              >
                {q[language]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Four Large Service Cards */}
      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
            {language === 'kk'
              ? 'Негізгі оқу бағыттары'
              : 'Основные направления обучения'}
          </h2>
          <p className="text-slate-700 text-base">
            {language === 'kk'
              ? 'Өзіңізге қажетті тақырыпты таңдаңыз — әр сабақ қарапайым қадамдардан тұрады.'
              : 'Выберите нужную тему — каждый урок состоит из простых и понятных шагов.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {serviceCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between gap-5 shadow-sm hover:border-blue-300 transition-colors"
              >
                <div className="space-y-4">
                  {card.illustration}
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6 text-[#0F294A]" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-display text-xl font-bold text-[#0F294A]">
                        {card.title[language]}
                      </h3>
                      <p className="text-slate-700 text-base leading-relaxed">
                        {card.desc[language]}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(card.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base transition-colors cursor-pointer min-h-[50px]"
                >
                  <span>{card.cta[language]}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Secondary Practical Sections: Smartphone and My Learning */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <Smartphone className="w-8 h-8 text-[#0F294A]" />
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {language === 'kk' ? 'Смартфонды үйренемін' : 'Учусь пользоваться смартфоном'}
            </h3>
            <p className="text-slate-700 text-sm">
              {language === 'kk'
                ? 'Қаріпті үлкейту, Wi-Fi қосу, WhatsApp және дауыс хабарламасы.'
                : 'Крупный шрифт, Wi-Fi, WhatsApp, фото и голосовые сообщения.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('smartphone')}
            className="w-full px-4 py-3 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 text-[#0F294A] border border-blue-200 font-bold text-sm cursor-pointer min-h-[46px]"
          >
            {language === 'kk' ? '8 сабақты ашу' : 'Открыть 8 уроков'}
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <GraduationCap className="w-8 h-8 text-[#0F294A]" />
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {language === 'kk' ? 'Менің оқуым' : 'Мое обучение'}
            </h3>
            <p className="text-slate-700 text-sm font-mono tabular-nums">
              {language === 'kk'
                ? `Аяқталған сабақтар: ${progress.completedLessonIds.length} / ${totalLessonsCount}`
                : `Пройдено уроков: ${progress.completedLessonIds.length} / ${totalLessonsCount}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learning')}
            className="w-full px-4 py-3 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 text-[#0F294A] border border-blue-200 font-bold text-sm cursor-pointer min-h-[46px]"
          >
            {language === 'kk' ? 'Прогресті көру' : 'Посмотреть прогресс'}
          </button>
        </div>
      </section>

      {/* Dedicated Entry Banner for Rights & Benefits */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
            <Scale className="w-6 h-6 text-[#0F294A]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? 'Менің құқықтарым мен жеңілдіктерім'
                : 'Мои права и льготы'}
            </h2>
            <p className="text-slate-700 text-base max-w-2xl">
              {language === 'kk'
                ? 'Қазақстан заңдары, зейнетақы мен жәрдемақы, тегін дәрілер, Қызылорда бойынша жергілікті жеңілдіктер және AI заң кеңесшісі.'
                : 'Действующие законы РК, пенсии и пособия, бесплатные лекарства, региональные льготы (включая Кызылорду) и AI-юрист.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('rights')}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base whitespace-nowrap shrink-0 cursor-pointer min-h-[52px]"
        >
          <span>{language === 'kk' ? 'Бөлімді ашу' : 'Открыть раздел'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </section>
    </div>
  );
};

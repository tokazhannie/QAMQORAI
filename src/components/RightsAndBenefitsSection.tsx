import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ExternalLink,
  FileText,
  Landmark,
  Loader2,
  MapPin,
  Newspaper,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  EligibilityRegion,
  LEGAL_NEWS_ITEMS,
  LEGAL_RIGHTS_TOPICS,
  SocialStatusTag,
  evaluateEligibleBenefits,
} from '../data/rightsAndBenefitsData';
import { Language } from '../types';
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../utils/speech';

interface RightsAndBenefitsSectionProps {
  language: Language;
}

type RightsSubTab = 'laws' | 'news' | 'advisor' | 'eligibility';

interface LegalChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: Array<{ title: string; uri: string }>;
}

const LEGAL_EXAMPLE_QUESTIONS = [
  {
    kk: 'Мен 67 жастамын, қандай жеңілдіктерім бар?',
    ru: 'Мне 67 лет, какие льготы мне положены?',
  },
  {
    kk: 'Коммуналдық төлемдерге көмек алуға бола ма?',
    ru: 'Можно ли получить помощь на оплату коммунальных услуг?',
  },
  {
    kk: 'Қандай дәрілер тегін беріледі?',
    ru: 'Какие лекарства выдаются бесплатно?',
  },
  {
    kk: 'Қандай жағдайда әлеуметтік көмек ала аламын?',
    ru: 'В каких случаях я могу получить социальную помощь?',
  },
  {
    kk: 'Қызылорда қаласында зейнеткерлерге қандай жеңілдіктер бар?',
    ru: 'Какие льготы есть для пенсионеров в Кызылорде?',
  },
];

export const RightsAndBenefitsSection: React.FC<RightsAndBenefitsSectionProps> = ({
  language,
}) => {
  const [activeTab, setActiveTab] = useState<RightsSubTab>('laws');

  // Tab 1: Laws & Rights state
  const [selectedTopicId, setSelectedTopicId] = useState(
    LEGAL_RIGHTS_TOPICS[0].id
  );
  const [showKyzylordaOnlyFocus, setShowKyzylordaOnlyFocus] = useState(false);

  // Tab 2: News filter state
  const [newsFilter, setNewsFilter] = useState<'all' | 'kyzylorda' | 'national'>(
    'all'
  );

  // Tab 3: AI Legal Advisor state
  const [advisorRegion, setAdvisorRegion] = useState<string>(
    'Қазақстан (жалпы)'
  );
  const [legalMessages, setLegalMessages] = useState<LegalChatMessage[]>(() => [
    {
      id: 'legal-welcome',
      role: 'model',
      text:
        language === 'kk'
          ? 'Сәлеметсіз бе! Мен — QAMQOR AI заң кеңесшісімін. Зейнетақы, жәрдемақы, тегін дәрі-дәрмек, тұрғын үй көмегі немесе мұрагерлік туралы кез келген сұрақты жазыңыз — қолданыстағы заңдар бойынша жауап беремін.'
          : 'Здравствуйте! Я — AI-юрист QAMQOR AI. Задайте вопрос о пенсиях, пособиях, бесплатных лекарствах, жилищной помощи или наследстве — отвечу по действующим законам РК.',
    },
  ]);
  const [legalInput, setLegalInput] = useState('');
  const [legalLoading, setLegalLoading] = useState(false);
  const [legalError, setLegalError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Tab 4: Interactive Eligibility Finder state
  const [age, setAge] = useState<number>(67);
  const [region, setRegion] = useState<EligibilityRegion>('kyzylorda_city');
  const [statuses, setStatuses] = useState<SocialStatusTag[]>(['pensioner']);

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLegalMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'legal-welcome') {
        return [
          {
            id: 'legal-welcome',
            role: 'model',
            text:
              language === 'kk'
                ? 'Сәлеметсіз бе! Мен — QAMQOR AI заң кеңесшісімін. Зейнетақы, жәрдемақы, тегін дәрі-дәрмек, тұрғын үй көмегі немесе мұрагерлік туралы кез келген сұрақты жазыңыз — қолданыстағы заңдар бойынша жауап беремін.'
                : 'Здравствуйте! Я — AI-юрист QAMQOR AI. Задайте вопрос о пенсиях, пособиях, бесплатных лекарствах, жилищной помощи или наследстве — отвечу по действующим законам РК.',
          },
        ];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'advisor') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [legalMessages, legalLoading, activeTab]);

  const activeTopic =
    LEGAL_RIGHTS_TOPICS.find((t) => t.id === selectedTopicId) ??
    LEGAL_RIGHTS_TOPICS[0];

  const visibleNews =
    newsFilter === 'all'
      ? LEGAL_NEWS_ITEMS
      : LEGAL_NEWS_ITEMS.filter((item) => item.category === newsFilter);

  const matchedBenefits = evaluateEligibleBenefits(age, region, statuses);
  const kyzylordaBenefits = matchedBenefits.filter(
    (b) => b.scope === 'kyzylorda'
  );
  const nationalBenefits = matchedBenefits.filter(
    (b) => b.scope === 'national'
  );

  const handleToggleStatus = (tag: SocialStatusTag) => {
    setStatuses((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleAskLegalAi = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    setActiveTab('advisor');
    setLegalError(null);
    stopSpeaking();
    setSpeakingId(null);

    const userMsg: LegalChatMessage = {
      id: `lu-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...legalMessages, userMsg];
    setLegalMessages(nextMessages);
    setLegalInput('');
    setLegalLoading(true);

    try {
      const res = await fetch('/api/legal-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => m.id !== 'legal-welcome')
            .map((m) => ({ role: m.role, text: m.text })),
          language,
          region: advisorRegion,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        sources?: Array<{ title: string; uri: string }>;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setLegalError(
          data.error ||
            (language === 'kk'
              ? 'AI заң кеңесшісі уақытша қолжетімсіз. Жоғарыдағы «Заңдар мен құқықтар» бөлімін пайдалана аласыз.'
              : 'AI-юрист временно недоступен. Вы можете воспользоваться справочником законов и льгот.')
        );
        return;
      }

      const botMsg: LegalChatMessage = {
        id: `lm-${Date.now()}`,
        role: 'model',
        text: data.reply,
        sources: data.sources,
      };
      setLegalMessages((prev) => [...prev, botMsg]);
    } catch {
      setLegalError(
        language === 'kk'
          ? 'Желілік байланыс үзілді. Қайталап көріңіз.'
          : 'Ошибка сети. Попробуйте снова.'
      );
    } finally {
      setLegalLoading(false);
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (!isSpeechSynthesisSupported()) {
      setVoiceNotice(
        language === 'kk'
          ? 'Бұл құрылғыда дауыстап оқу қолжетімсіз.'
          : 'Озвучивание текста недоступно на этом устройстве.'
      );
      return;
    }
    setSpeakingId(id);
    speakText(text, language, () => setSpeakingId(null));
  };

  const subTabs: Array<{
    id: RightsSubTab;
    icon: React.ComponentType<{ className?: string }>;
    kk: string;
    ru: string;
  }> = [
    {
      id: 'laws',
      icon: Scale,
      kk: '1. Заңдар мен құқықтар',
      ru: '1. Законы и права',
    },
    {
      id: 'news',
      icon: Newspaper,
      kk: '2. Жаңалықтар',
      ru: '2. Новости',
    },
    {
      id: 'advisor',
      icon: Bot,
      kk: '3. AI заң кеңесшісі',
      ru: '3. AI-юрист',
    },
    {
      id: 'eligibility',
      icon: Sparkles,
      kk: '4. Маған тиесілі жеңілдіктер',
      ru: '4. Мои льготы',
    },
  ];

  const statusCheckboxes: Array<{
    id: SocialStatusTag;
    kk: string;
    ru: string;
  }> = [
    {
      id: 'pensioner',
      kk: 'Жасыма байланысты зейнеткермін',
      ru: 'Пенсионер(ка) по возрасту',
    },
    {
      id: 'chronic_illness',
      kk: 'Емханада созылмалы ауру бойынша есепте тұрамын',
      ru: 'Состою на диспансерном учете в поликлинике',
    },
    {
      id: 'high_utility_cost',
      kk: 'Коммуналдық төлем табысымның 5–10%-ынан асады',
      ru: 'Коммунальные расходы выше 5–10% от дохода',
    },
    {
      id: 'homeowner_alone',
      kk: 'Жалғыз тұрамын / үйде тек зейнеткерлер тіркелген',
      ru: 'Проживаю один/одна (или только пенсионеры в квартире)',
    },
    {
      id: 'disability_1_2',
      kk: 'Мүгедектігім бар (I немесе II топ)',
      ru: 'Есть инвалидность (I или II группа)',
    },
    {
      id: 'veteran',
      kk: 'Ардагер / Тыл еңбеккері / Еңбек ардагерімін',
      ru: 'Ветеран / Труженик тыла / Ветеран труда',
    },
    {
      id: 'awarded_mother',
      kk: '«Алтын алқа» / «Күміс алқа» / «Батыр ана» иегерімін',
      ru: 'Награждена «Алтын алқа» / «Күміс алқа» / «Батыр ана»',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
              <Scale className="w-6 h-6 text-[#0F294A]" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
                {language === 'kk'
                  ? '«Менің құқықтарым мен жеңілдіктерім»'
                  : '«Мои права и льготы»'}
              </h1>
              <p className="text-slate-700 text-base leading-relaxed max-w-3xl">
                {language === 'kk'
                  ? 'Қазақстан Республикасының қолданыстағы заңдары, мемлекеттік жеңілдіктер, Қызылорда қаласы мен облысының жергілікті қолдау шаралары туралы қарапайым әрі сенімді ақпарат.'
                  : 'Понятная информация о действующих законах РК, государственных льготах и региональных мерах поддержки (включая г. Кызылорду и область).'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="https://adilet.zan.kz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-bold whitespace-nowrap min-h-[42px]"
            >
              <span>adilet.zan.kz</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.gov.kz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-bold whitespace-nowrap min-h-[42px]"
            >
              <span>gov.kz</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://egov.kz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-bold whitespace-nowrap min-h-[42px]"
            >
              <span>egov.kz</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* 4 Segmented Sub-Tabs */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2"
          role="tablist"
          aria-label={
            language === 'kk'
              ? 'Құқықтар мен жеңілдіктер бөлімшелері'
              : 'Подразделы прав и льгот'
          }
        >
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl font-bold text-sm sm:text-base whitespace-nowrap cursor-pointer min-h-[52px] transition-colors ${
                  active
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-[#EFF6FF] hover:bg-blue-100 text-[#0F294A] border border-blue-200'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{tab[language]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: 1. Заңдар мен құқықтар */}
      {activeTab === 'laws' && (
        <div className="space-y-6">
          {/* Kyzylorda quick highlight filter */}
          <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MapPin className="w-6 h-6 text-[#0F294A] shrink-0" />
              <p className="text-sm sm:text-base font-semibold text-[#0F294A]">
                {language === 'kk'
                  ? 'Қызылорда қаласы мен облысы бойынша жергілікті ережелері бар тақырыптарды бөлек көру:'
                  : 'Показать темы с особыми условиями для г. Кызылорды и Кызылординской области:'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowKyzylordaOnlyFocus((prev) => !prev);
                if (!showKyzylordaOnlyFocus) {
                  setSelectedTopicId('right-transport');
                }
              }}
              aria-pressed={showKyzylordaOnlyFocus}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap cursor-pointer min-h-[44px] transition-colors ${
                showKyzylordaOnlyFocus
                  ? 'bg-[#15803D] text-white'
                  : 'bg-white text-[#0F294A] border border-blue-300 hover:bg-blue-50'
              }`}
            >
              {showKyzylordaOnlyFocus
                ? language === 'kk'
                  ? 'Қызылорда: Қосулы (Барлығын көру)'
                  : 'Кызылорда: Вкл (Показать все)'
                : language === 'kk'
                ? 'Қызылорда жеңілдіктерін бөлектеу'
                : 'Выделить льготы Кызылорды'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Topic List (9 items) */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 space-y-2.5">
              <p className="text-sm font-bold text-[#0F294A] px-1 pb-1">
                {language === 'kk'
                  ? 'Құқықтық бағытты таңдаңыз (9 тақырып):'
                  : 'Выберите правовую тему (9 тем):'}
              </p>
              {LEGAL_RIGHTS_TOPICS.filter(
                (t) => !showKyzylordaOnlyFocus || Boolean(t.kyzylordaNote)
              ).map((topic, index) => {
                const isSelected = topic.id === activeTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer min-h-[54px] space-y-1 ${
                      isSelected
                        ? 'bg-[#0F294A] text-white border-[#0F294A]'
                        : 'bg-[#FAF9F6] hover:bg-[#EFF6FF] text-[#0F294A] border-slate-200'
                    }`}
                  >
                    <p className="font-bold text-base leading-snug">
                      {index + 1}. {topic.title[language]}
                    </p>
                    {topic.kyzylordaNote && (
                      <p
                        className={`text-xs font-semibold ${
                          isSelected ? 'text-emerald-300' : 'text-[#15803D]'
                        }`}
                      >
                        {language === 'kk'
                          ? 'Қызылорда бойынша түсіндірме бар'
                          : 'Есть пояснение по Кызылорде'}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Detail Panel */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <h2 className="font-display text-2xl font-bold text-[#0F294A]">
                  {activeTopic.title[language]}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    handleSpeak(
                      activeTopic.id,
                      `${activeTopic.title[language]}. ${activeTopic.summary[language]} ${activeTopic.eligibility[language]} ${activeTopic.howToApply[language]}`
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-bold cursor-pointer min-h-[44px]"
                >
                  {speakingId === activeTopic.id ? (
                    <>
                      <VolumeX className="w-4 h-4 text-[#B91C1C]" />
                      <span>{language === 'kk' ? 'Тоқтату' : 'Остановить'}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#15803D]" />
                      <span>{language === 'kk' ? 'Тыңдау' : 'Озвучить'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-5 space-y-2">
                <p className="text-sm font-bold text-[#15803D]">
                  {language === 'kk' ? 'Қарапайым түсіндірме' : 'Простым языком'}
                </p>
                <p className="text-lg text-[#0F294A] leading-relaxed">
                  {activeTopic.summary[language]}
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0F294A]">
                    <FileText className="w-4 h-4" />
                    <span>
                      {language === 'kk'
                        ? 'Қолданыстағы заң негізі'
                        : 'Действующий закон'}
                    </span>
                  </div>
                  <p className="text-base font-semibold text-[#0F294A]">
                    {activeTopic.lawName[language]}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5">
                  <p className="text-sm font-bold text-[#0F294A]">
                    {language === 'kk'
                      ? 'Кімдерге және қандай шартпен беріледі?'
                      : 'Кому и на каких условиях предоставляется?'}
                  </p>
                  <p className="text-base text-slate-800 leading-relaxed">
                    {activeTopic.eligibility[language]}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5">
                  <p className="text-sm font-bold text-[#0F294A]">
                    {language === 'kk'
                      ? 'Қалай және қайда өтініш беру керек?'
                      : 'Как и куда подать заявление?'}
                  </p>
                  <p className="text-base text-slate-800 leading-relaxed">
                    {activeTopic.howToApply[language]}
                  </p>
                </div>

                {activeTopic.kyzylordaNote && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#15803D]">
                      <MapPin className="w-4 h-4" />
                      <span>
                        {language === 'kk'
                          ? 'Қызылорда қаласы мен облысы бойынша нақты ақпарат'
                          : 'Уточнение по г. Кызылорде и области'}
                      </span>
                    </div>
                    <p className="text-base text-[#0F294A] leading-relaxed">
                      {activeTopic.kyzylordaNote[language]}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
                <a
                  href={activeTopic.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base min-h-[50px]"
                >
                  <span>{activeTopic.officialSourceLabel[language]}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() =>
                    void handleAskLegalAi(
                      language === 'kk'
                        ? `«${activeTopic.title.kk}» тақырыбы бойынша өтініш беру тәртібін және нақты шарттарын қарапайым тілмен түсіндіріп беріңізші.`
                        : `Объясните простыми словами условия и порядок оформления по теме «${activeTopic.title.ru}».`
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[50px]"
                >
                  <Bot className="w-5 h-5" />
                  <span>
                    {language === 'kk'
                      ? 'AI заң кеңесшісінен сұрау'
                      : 'Спросить у AI-юриста'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 2. Жаңалықтар мен заңнамалық өзгерістер */}
      {activeTab === 'news' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0F294A]">
                {language === 'kk'
                  ? 'Жаңалықтар мен заңнамалық өзгерістер'
                  : 'Новости и изменения в законодательстве'}
              </h2>
              <p className="text-slate-700 text-base mt-1">
                {language === 'kk'
                  ? 'Қарт адамдарға қатысты маңызды өзгерістер ресми дереккөздерімен бірге.'
                  : 'Важные изменения для старшего поколения с указанием официальных источников.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setNewsFilter('all')}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer min-h-[44px] ${
                  newsFilter === 'all'
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
                }`}
              >
                {language === 'kk' ? 'Барлығы (6)' : 'Все (6)'}
              </button>
              <button
                type="button"
                onClick={() => setNewsFilter('kyzylorda')}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer min-h-[44px] ${
                  newsFilter === 'kyzylorda'
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
                }`}
              >
                {language === 'kk' ? 'Қызылорда өңірі' : 'Кызылорда'}
              </button>
              <button
                type="button"
                onClick={() => setNewsFilter('national')}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer min-h-[44px] ${
                  newsFilter === 'national'
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
                }`}
              >
                {language === 'kk' ? 'Республикалық' : 'Республиканские'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleNews.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 font-semibold">
                    <span>{item.publishedDate[language]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#15803D]">
                      {item.category === 'kyzylorda'
                        ? language === 'kk'
                          ? 'Қызылорда қаласы мен облысы'
                          : 'Кызылорда и область'
                        : language === 'kk'
                        ? 'Қазақстан Республикасы'
                        : 'Республика Казахстан'}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#0F294A]">
                    {item.title[language]}
                  </h3>

                  <p className="text-base text-slate-800 leading-relaxed">
                    {item.summary[language]}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={item.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F294A] hover:text-[#15803D]"
                  >
                    <span>{item.officialSourceName}</span>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: 3. AI заң кеңесшісі */}
      {activeTab === 'advisor' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0F294A]">
                  {language === 'kk'
                    ? 'AI заң кеңесшісі (ҚР заңнамасы бойынша)'
                    : 'AI-юрист (по законодательству РК)'}
                </h2>
                <p className="text-slate-700 text-base mt-1">
                  {language === 'kk'
                    ? 'Сұрағыңызды жазыңыз. Заң атауы, бабы, өтініш беру тәртібі мен ресми сілтемені көрсетіп беремін.'
                    : 'Напишите вопрос — укажу действующий закон, порядок обращения и официальную ссылку.'}
                </p>
              </div>

              <div className="shrink-0">
                <label
                  htmlFor="legal-region-select"
                  className="block text-xs font-bold text-slate-600 mb-1"
                >
                  {language === 'kk' ? 'Сіздің өңіріңіз:' : 'Ваш регион:'}
                </label>
                <select
                  id="legal-region-select"
                  value={advisorRegion}
                  onChange={(e) => setAdvisorRegion(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#0F294A] font-bold text-sm min-h-[44px]"
                >
                  <option value="Қызылорда қаласы">
                    {language === 'kk' ? 'Қызылорда қаласы' : 'г. Кызылорда'}
                  </option>
                  <option value="Қызылорда облысы">
                    {language === 'kk'
                      ? 'Қызылорда облысы'
                      : 'Кызылординская область'}
                  </option>
                  <option value="Қазақстан (жалпы)">
                    {language === 'kk'
                      ? 'Қазақстан (басқа өңір)'
                      : 'Казахстан (другой регион)'}
                  </option>
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-sm font-bold text-[#0F294A]">
                {language === 'kk'
                  ? 'Мысал сұрақтар (басып көріңіз):'
                  : 'Примеры вопросов (нажмите для ответа):'}
              </p>
              <div className="flex flex-wrap gap-2">
                {LEGAL_EXAMPLE_QUESTIONS.map((q) => (
                  <button
                    key={q.kk}
                    type="button"
                    disabled={legalLoading}
                    onClick={() => void handleAskLegalAi(q[language])}
                    className="text-left px-4 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-semibold cursor-pointer disabled:opacity-50 min-h-[44px]"
                  >
                    {q[language]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5">
            <div
              className="space-y-4 max-h-[520px] overflow-y-auto pr-1"
              aria-live="polite"
            >
              {legalMessages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[92%] sm:max-w-[82%] rounded-2xl p-5 space-y-3 ${
                        isUser
                          ? 'bg-[#0F294A] text-white'
                          : 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
                      }`}
                    >
                      {!isUser && (
                        <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
                          <Scale className="w-4 h-4" />
                          <span>
                            {language === 'kk'
                              ? 'QAMQOR AI · Заң кеңесшісі'
                              : 'QAMQOR AI · Юрист'}
                          </span>
                        </div>
                      )}

                      <div className="whitespace-pre-line text-base leading-relaxed">
                        {msg.text}
                      </div>

                      {!isUser && msg.sources && msg.sources.length > 0 && (
                        <div className="pt-2 border-t border-blue-200/70 space-y-1.5">
                          <p className="text-xs font-bold text-[#0F294A]">
                            {language === 'kk'
                              ? 'Тексерілген дереккөздер:'
                              : 'Проверенные источники:'}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {msg.sources.map((src, idx) => (
                              <a
                                key={idx}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-xs font-semibold text-[#0F294A] hover:text-[#15803D]"
                              >
                                <span className="truncate max-w-[200px]">
                                  {src.title}
                                </span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {!isUser && (
                        <div className="pt-2 border-t border-blue-200/70">
                          <button
                            type="button"
                            onClick={() => handleSpeak(msg.id, msg.text)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-[#0F294A] text-sm font-semibold cursor-pointer min-h-[40px]"
                          >
                            {speakingId === msg.id ? (
                              <>
                                <VolumeX className="w-4 h-4 text-[#B91C1C]" />
                                <span>
                                  {language === 'kk' ? 'Тоқтату' : 'Остановить'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-4 h-4 text-[#15803D]" />
                                <span>
                                  {language === 'kk' ? 'Дауыстап оқу' : 'Озвучить'}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {legalLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 flex items-center gap-3 text-[#0F294A] font-semibold">
                    <Loader2 className="w-5 h-5 animate-spin text-[#15803D]" />
                    <span>
                      {language === 'kk'
                        ? 'Қолданыстағы заңдарды тексеріп, жауап дайындап жатырмын...'
                        : 'Проверяю действующие нормы и готовлю ответ...'}
                    </span>
                  </div>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {legalError && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" />
                <p className="text-[#B91C1C] font-semibold text-base">
                  {legalError}
                </p>
              </div>
            )}

            {voiceNotice && (
              <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-3.5 text-sm font-semibold text-[#0F294A]">
                {voiceNotice}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAskLegalAi(legalInput);
              }}
              className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-200"
            >
              <label htmlFor="legal-ai-input" className="sr-only">
                {language === 'kk' ? 'Сұрағыңызды жазыңыз' : 'Напишите вопрос'}
              </label>
              <input
                id="legal-ai-input"
                type="text"
                value={legalInput}
                onChange={(e) => setLegalInput(e.target.value)}
                placeholder={
                  language === 'kk'
                    ? 'Мысалы: Мен 67 жастамын, қандай жеңілдіктерім бар?'
                    : 'Например: Мне 67 лет, какие у меня льготы?'
                }
                className="flex-1 px-5 py-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-300 text-[#0F294A] text-base min-h-[54px]"
              />

              <button
                type="submit"
                disabled={legalLoading || !legalInput.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer disabled:opacity-50 min-h-[54px] whitespace-nowrap shrink-0"
              >
                <Send className="w-5 h-5" />
                <span>{language === 'kk' ? 'Сұрау' : 'Спросить'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: 4. Маған тиесілі жеңілдіктер */}
      {activeTab === 'eligibility' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0F294A]">
                {language === 'kk'
                  ? 'Маған тиесілі жеңілдіктерді анықтау'
                  : 'Подбор положенных мне льгот'}
              </h2>
              <p className="text-slate-700 text-base mt-1">
                {language === 'kk'
                  ? 'Жасыңызды, тұрғылықты жеріңізді және мәртебеңізді белгілеңіз — сізге сәйкес келуі мүмкін барлық жеңілдіктер төменде бірден көрсетіледі.'
                  : 'Укажите возраст, место жительства и ваш статус — подходящие меры поддержки появятся ниже.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Age Input */}
              <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 space-y-3">
                <label
                  htmlFor="eligibility-age"
                  className="block font-bold text-base text-[#0F294A]"
                >
                  {language === 'kk' ? '1. Жасыңыз:' : '1. Ваш возраст:'}{' '}
                  <span className="font-mono tabular-nums text-[#15803D]">
                    {age} {language === 'kk' ? 'жас' : 'лет'}
                  </span>
                </label>
                <input
                  id="eligibility-age"
                  type="range"
                  min={50}
                  max={95}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full accent-[#15803D] cursor-pointer h-3"
                />
                <div className="flex flex-wrap gap-2">
                  {[55, 61, 63, 67, 75, 80].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAge(preset)}
                      className={`px-3 py-1.5 rounded-lg font-mono tabular-nums text-sm font-bold cursor-pointer min-h-[38px] ${
                        age === preset
                          ? 'bg-[#0F294A] text-white'
                          : 'bg-white text-[#0F294A] border border-blue-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Region Picker */}
              <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 space-y-3">
                <p className="font-bold text-base text-[#0F294A]">
                  {language === 'kk'
                    ? '2. Тұрғылықты жеріңіз:'
                    : '2. Место жительства:'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'kyzylorda_city' as EligibilityRegion,
                      kk: 'Қызылорда қаласы',
                      ru: 'г. Кызылорда',
                    },
                    {
                      id: 'kyzylorda_region' as EligibilityRegion,
                      kk: 'Қызылорда облысы (аудан)',
                      ru: 'Кызылординская обл.',
                    },
                    {
                      id: 'astana_almaty' as EligibilityRegion,
                      kk: 'Астана / Алматы / Шымкент',
                      ru: 'Астана / Алматы / Шымкент',
                    },
                    {
                      id: 'other_region' as EligibilityRegion,
                      kk: 'Басқа облыс / қала',
                      ru: 'Другая область / город',
                    },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRegion(r.id)}
                      className={`px-3.5 py-2.5 rounded-xl text-sm font-bold text-left cursor-pointer min-h-[46px] transition-colors ${
                        region === r.id
                          ? 'bg-[#0F294A] text-white'
                          : 'bg-white text-[#0F294A] border border-blue-200 hover:bg-blue-50'
                      }`}
                    >
                      {r[language]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Social Status Multi-Checkboxes */}
            <div className="space-y-3">
              <p className="font-bold text-base text-[#0F294A]">
                {language === 'kk'
                  ? '3. Сізге сәйкес келетін жағдайларды белгілеңіз:'
                  : '3. Отметьте подходящие к вам статусы:'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {statusCheckboxes.map((st) => {
                  const checked = statuses.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleToggleStatus(st.id)}
                      aria-pressed={checked}
                      className={`text-left p-4 rounded-2xl border-2 flex items-center gap-3 cursor-pointer min-h-[56px] transition-colors ${
                        checked
                          ? 'bg-emerald-50 border-[#15803D] text-[#0F294A]'
                          : 'bg-[#FAF9F6] border-slate-200 text-[#0F294A] hover:bg-[#EFF6FF]'
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#15803D] border-[#15803D] text-white'
                            : 'bg-white border-slate-400'
                        }`}
                      >
                        {checked && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                      <span className="font-semibold text-base">
                        {st[language]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {kyzylordaBenefits.length > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin className="w-7 h-7 text-[#15803D] shrink-0" />
                  <h3 className="font-display text-2xl font-bold text-[#0F294A]">
                    {language === 'kk'
                      ? 'Қызылорда қаласы мен облысы бойынша жергілікті жеңілдіктер'
                      : 'Региональные льготы для г. Кызылорды и области'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {kyzylordaBenefits.map((b) => (
                    <div
                      key={b.id}
                      className="bg-white border border-emerald-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <h4 className="font-display text-lg font-bold text-[#0F294A]">
                          {b.title[language]}
                        </h4>
                        <p className="text-sm text-slate-800">
                          <strong>
                            {language === 'kk' ? 'Кімдерге: ' : 'Кому: '}
                          </strong>
                          {b.whoGetsIt[language]}
                        </p>
                        <p className="text-sm text-slate-800">
                          <strong>
                            {language === 'kk' ? 'Шарттары: ' : 'Условия: '}
                          </strong>
                          {b.conditions[language]}
                        </p>
                        <p className="text-sm text-slate-800">
                          <strong>
                            {language === 'kk'
                              ? 'Қайда жүгіну: '
                              : 'Куда обращаться: '}
                          </strong>
                          {b.whereToApply[language]}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-600">
                          {b.lawReference[language]}
                        </span>
                        <a
                          href={b.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#15803D] hover:underline"
                        >
                          <span>{b.officialLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <Landmark className="w-7 h-7 text-[#0F294A] shrink-0" />
                <h3 className="font-display text-2xl font-bold text-[#0F294A]">
                  {language === 'kk'
                    ? `Сізге сәйкес келетін республикалық құқықтар (${nationalBenefits.length})`
                    : `Подходящие республиканские права и льготы (${nationalBenefits.length})`}
                </h3>
              </div>

              {nationalBenefits.length === 0 ? (
                <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-5 flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-[#0F294A] shrink-0 mt-0.5" />
                  <p className="text-base font-semibold text-[#0F294A]">
                    {language === 'kk'
                      ? 'Нәтиже көру үшін жоғарыдан жасыңызды немесе өзіңізге сай әлеуметтік мәртебені таңдаңыз.'
                      : 'Выберите ваш возраст или подходящий социальный статус выше, чтобы увидеть доступные льготы.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {nationalBenefits.map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <h4 className="font-display text-lg font-bold text-[#0F294A]">
                          {b.title[language]}
                        </h4>
                        <p className="text-sm text-slate-800">
                          <strong>
                            {language === 'kk' ? 'Кімдерге: ' : 'Кому: '}
                          </strong>
                          {b.whoGetsIt[language]}
                        </p>
                        <p className="text-sm text-slate-800">
                          <strong>
                            {language === 'kk' ? 'Шарттары: ' : 'Условия: '}
                          </strong>
                          {b.conditions[language]}
                        </p>
                        <p className="text-sm text-slate-800">
                          <strong>
                            {language === 'kk'
                              ? 'Қайда жүгіну: '
                              : 'Куда обращаться: '}
                          </strong>
                          {b.whereToApply[language]}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-600">
                          {b.lawReference[language]}
                        </span>
                        <a
                          href={b.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#0F294A] hover:text-[#15803D]"
                        >
                          <span>{b.officialLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChatMessage, Language, LiteracyLevel, PageSection } from '../types';
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../utils/speech';

interface AiAssistantSectionProps {
  language: Language;
  literacyLevel: LiteracyLevel;
  onLiteracyChange: (level: LiteracyLevel) => void;
  prefilledPrompt: string;
  onClearPrefilled: () => void;
  onNavigate: (section: PageSection) => void;
}

const EXAMPLE_QUESTIONS = [
  {
    kk: 'Kaspi арқылы балама қалай ақша жіберемін?',
    ru: 'Как перевести деньги сыну через Kaspi?',
  },
  {
    kk: 'Коммуналдық төлемді қалай төлеймін?',
    ru: 'Как оплатить коммунальные услуги?',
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
    kk: 'Телефоныма келген SMS-ті қалай түсінемін?',
    ru: 'Как понять пришедшее на телефон SMS?',
  },
  {
    kk: 'Маған банк қызметкерімін деп хабарласты. Не істеймін?',
    ru: 'Мне позвонили и представились сотрудником банка. Что делать?',
  },
  {
    kk: 'Телефондағы қаріпті қалай үлкейтемін?',
    ru: 'Как увеличить шрифт на телефоне?',
  },
];

export const AiAssistantSection: React.FC<AiAssistantSectionProps> = ({
  language,
  literacyLevel,
  onLiteracyChange,
  prefilledPrompt,
  onClearPrefilled,
  onNavigate,
}) => {
  const welcomeMessage = (lang: Language): ChatMessage => ({
    id: 'welcome',
    role: 'model',
    text:
      lang === 'kk'
        ? 'Сәлеметсіз бе! Мен — QAMQOR AI көмекшісімін. Маған кез келген сұрағыңызды қарапайым тілде жазыңыз. Мен бәрін қадамдап түсіндіріп беремін.'
        : 'Здравствуйте! Я — помощник QAMQOR AI. Напишите любой вопрос простыми словами, и я объясню всё по шагам.',
    timestamp: Date.now(),
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    welcomeMessage(language),
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [welcomeMessage(language)];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const sendMessage = async (textToSend: string, simplifyLast = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed && !simplifyLast) return;

    setErrorMessage(null);
    stopSpeaking();
    setSpeakingMessageId(null);

    let updatedMessages = messages;
    if (!simplifyLast) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
      };
      updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setInput('');
    }

    setIsLoading(true);
    try {
      const payloadMessages = updatedMessages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          language,
          literacyLevel,
          simplifyLast,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        setErrorMessage(
          data.error ||
            (language === 'kk'
              ? 'AI көмекшісі уақытша жауап бере алмады. Бірақ барлық оқу бөлімдері ашық.'
              : 'AI-помощник временно недоступен. Но все учебные разделы полностью работают.')
        );
        return;
      }

      const botMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setErrorMessage(
        language === 'kk'
          ? 'Желілік байланыс үзілді. Интернетті тексеріп қайта көріңіз немесе оқу сабақтарын ашыңыз.'
          : 'Ошибка соединения. Проверьте интернет и попробуйте снова или откройте учебные уроки.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (prefilledPrompt.trim()) {
      const prompt = prefilledPrompt;
      onClearPrefilled();
      void sendMessage(prompt);
    }
  }, [prefilledPrompt]);

  const handleSpeak = (msg: ChatMessage) => {
    if (speakingMessageId === msg.id) {
      stopSpeaking();
      setSpeakingMessageId(null);
      return;
    }
    if (!isSpeechSynthesisSupported()) {
      setVoiceNote(
        language === 'kk'
          ? 'Бұл құрылғыда дауыстап оқу функциясы қолжетімсіз.'
          : 'На этом устройстве озвучивание текста недоступно.'
      );
      return;
    }
    setSpeakingMessageId(msg.id);
    speakText(msg.text, language, () => setSpeakingMessageId(null));
  };

  const literacyOptions: Array<{ id: LiteracyLevel; kk: string; ru: string }> = [
    { id: 'beginner', kk: 'Жаңадан бастаушы', ru: 'Начинающий' },
    { id: 'basic', kk: 'Базалық деңгей', ru: 'Базовый уровень' },
    { id: 'confident', kk: 'Сенімді қолданушы', ru: 'Уверенный' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Literacy Level */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {language === 'kk' ? 'QAMQOR AI көмекшісі' : 'Помощник QAMQOR AI'}
            </h1>
            <p className="text-slate-700 text-base">
              {language === 'kk'
                ? 'Түсіндірме күрделілігін өзіңізге ыңғайлы етіп таңдаңыз:'
                : 'Выберите удобный уровень объяснений:'}
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5 bg-[#EFF6FF] p-1.5 rounded-2xl border border-blue-200"
            role="group"
            aria-label={language === 'kk' ? 'Деңгей таңдау' : 'Выбор уровня'}
          >
            {literacyOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLiteracyChange(opt.id)}
                aria-pressed={literacyLevel === opt.id}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer min-h-[42px] transition-colors ${
                  literacyLevel === opt.id
                    ? 'bg-[#0F294A] text-white'
                    : 'text-[#0F294A] hover:bg-white'
                }`}
              >
                {opt[language]}
              </button>
            ))}
          </div>
        </div>

        {/* Security Reminder */}
        <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-[#0F294A] shrink-0 mt-0.5" />
          <p className="text-sm font-semibold text-[#0F294A]">
            {language === 'kk'
              ? 'Қауіпсіздік ережесі: Мұнда ешқашан банк құпиясөзін, PIN-кодты, SMS кодын немесе карта нөмірін жазбаңыз.'
              : 'Правило безопасности: никогда не вводите здесь пароли от банка, ПИН-коды, SMS-коды или номер карты.'}
          </p>
        </div>
      </div>

      {/* Example Quick Questions */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-3">
        <p className="text-sm font-bold text-[#0F294A]">
          {language === 'kk'
            ? 'Мысал сұрақтар (басып көріңіз):'
            : 'Примеры вопросов (нажмите для ответа):'}
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_QUESTIONS.map((q) => (
            <button
              key={q.kk}
              type="button"
              disabled={isLoading}
              onClick={() => void sendMessage(q[language])}
              className="text-left px-4 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 min-h-[44px]"
            >
              {q[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Area */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5">
        <div
          className="space-y-4 max-h-[520px] overflow-y-auto pr-1"
          aria-live="polite"
        >
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            const isLastModel =
              !isUser && idx === messages.length - 1 && msg.id !== 'welcome';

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
                      <Bot className="w-4 h-4" />
                      <span>QAMQOR AI</span>
                    </div>
                  )}

                  <div className="whitespace-pre-line text-base leading-relaxed">
                    {msg.text}
                  </div>

                  {!isUser && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-blue-200/70">
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-[#0F294A] text-sm font-semibold cursor-pointer min-h-[40px]"
                      >
                        {speakingMessageId === msg.id ? (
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

                      {isLastModel && (
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => void sendMessage('', true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-[#0F294A] text-sm font-semibold cursor-pointer disabled:opacity-50 min-h-[40px]"
                        >
                          <RefreshCw className="w-4 h-4 text-[#0F294A]" />
                          <span>
                            {language === 'kk'
                              ? 'Қайта түсіндір (қарапайым)'
                              : 'Объясни еще проще'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-4 flex items-center gap-3 text-[#0F294A] font-semibold">
                <Loader2 className="w-5 h-5 animate-spin text-[#15803D]" />
                <span>
                  {language === 'kk'
                    ? 'Жауап дайындап жатырмын...'
                    : 'Готовлю понятный ответ...'}
                </span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Error & Voice Notice */}
        {errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" />
              <p className="text-[#B91C1C] font-semibold text-base">
                {errorMessage}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('kaspi')}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-[#0F294A] font-semibold text-sm cursor-pointer min-h-[40px]"
              >
                {language === 'kk' ? 'Kaspi сабақтары' : 'Уроки Kaspi'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('egov')}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-[#0F294A] font-semibold text-sm cursor-pointer min-h-[40px]"
              >
                {language === 'kk' ? 'eGov нұсқаулығы' : 'Гид eGov'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scam')}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-[#0F294A] font-semibold text-sm cursor-pointer min-h-[40px]"
              >
                {language === 'kk' ? 'Алаяқтардан қорғану' : 'Защита от мошенников'}
              </button>
            </div>
          </div>
        )}

        {voiceNote && (
          <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-3.5 text-sm font-semibold text-[#0F294A]">
            {voiceNote}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-200"
        >
          <label htmlFor="ai-chat-input" className="sr-only">
            {language === 'kk' ? 'Сұрағыңызды жазыңыз' : 'Напишите вопрос'}
          </label>
          <input
            id="ai-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'kk'
                ? 'Сұрағыңызды осында жазыңыз...'
                : 'Напишите ваш вопрос здесь...'
            }
            className="flex-1 px-5 py-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-300 text-[#0F294A] placeholder:text-slate-500 text-base min-h-[54px]"
          />

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer disabled:opacity-50 min-h-[54px] whitespace-nowrap shrink-0"
          >
            <Send className="w-5 h-5" />
            <span>{language === 'kk' ? 'Жіберу' : 'Отправить'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

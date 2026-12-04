import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  ExternalLink,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { ChatMessage, Language, LiteracyLevel, PageSection } from '../types';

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
  {
    kk: 'Немереме туған күнге жылы тілек жазып берші',
    ru: 'Помогите написать теплое поздравление внуку на день рождения',
  },
  {
    kk: 'Бүгінгі ауа райы мен 2026 жылғы зейнетақы жаңалықтары қандай?',
    ru: 'Какая сегодня погода и какие новости по пенсиям в 2026 году?',
  },
];

function renderFormattedText(raw: string): React.ReactNode {
  const cleaned = raw.replace(/^#{1,6}\s+/gm, '');
  const lines = cleaned.split('\n');

  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={partIdx} className="font-bold text-[#0F294A]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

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
        ? 'Сәлеметсіз бе! Мен — QAMQOR AI көмекшісімін. Телефон, Kaspi, eGov, дәрігерге жазылу, заң мен жеңілдіктер, денсаулық, ауа райы немесе күнделікті өмірге қатысты кез келген сұрағыңызды жаза беріңіз — түсінікті әрі толық жауап беремін.'
        : 'Здравствуйте! Я — помощник QAMQOR AI. Пишите любой вопрос: о телефоне, Kaspi, eGov, записи к врачу, законах, здоровье, погоде или повседневных делах — я отвечу понятно и подробно.',
    timestamp: Date.now(),
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    welcomeMessage(language),
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingFirstToken, setIsWaitingFirstToken] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const conversationCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [welcomeMessage(language)];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend: string, simplifyLast = false) => {
    const trimmed = textToSend.trim();
    if ((!trimmed && !simplifyLast) || isLoading) return;

    setErrorMessage(null);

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

    conversationCardRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    setIsLoading(true);
    setIsWaitingFirstToken(true);
    const botId = `m-${Date.now()}`;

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
          stream: true,
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok || !contentType.includes('text/event-stream') || !res.body) {
        let errorText =
          language === 'kk'
            ? 'AI көмекшісі уақытша жауап бере алмады. Бірақ барлық оқу бөлімдері ашық.'
            : 'AI-помощник временно недоступен. Но все учебные разделы полностью работают.';
        try {
          const data = (await res.json()) as {
            reply?: string;
            sources?: Array<{ title: string; uri: string }>;
            error?: string;
          };
          if (res.ok && data.reply) {
            setMessages((prev) => [
              ...prev,
              {
                id: botId,
                role: 'model',
                text: data.reply!,
                sources: data.sources,
                timestamp: Date.now(),
              },
            ]);
            return;
          }
          if (data.error) errorText = data.error;
        } catch {
          // ignore non-JSON parse failure
        }
        setErrorMessage(errorText);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';
      let addedMessage = false;

      const processLine = (line: string) => {
        if (!line.startsWith('data:')) return;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr) return;

        let parsed: {
          delta?: string;
          done?: boolean;
          sources?: Array<{ title: string; uri: string }>;
          error?: string;
        };
        try {
          parsed = JSON.parse(jsonStr);
        } catch {
          return;
        }

        if (parsed.error) {
          setErrorMessage(parsed.error);
          return;
        }

        if (parsed.delta) {
          accumulatedText += parsed.delta;
          if (!addedMessage) {
            addedMessage = true;
            setIsWaitingFirstToken(false);
            setMessages((prev) => [
              ...prev,
              {
                id: botId,
                role: 'model',
                text: accumulatedText,
                timestamp: Date.now(),
              },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botId ? { ...m, text: accumulatedText } : m
              )
            );
          }
        }

        if (parsed.done && parsed.sources && parsed.sources.length > 0) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botId ? { ...m, sources: parsed.sources } : m
            )
          );
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          processLine(line.trim());
        }
      }

      if (buffer.trim()) {
        processLine(buffer.trim());
      }

      if (!addedMessage) {
        setErrorMessage((prev) =>
          prev ??
          (language === 'kk'
            ? 'Жауап алу кезінде қате шықты. Қайталап көріңіз.'
            : 'Произошла ошибка при получении ответа. Попробуйте еще раз.')
        );
      }
    } catch {
      setErrorMessage(
        language === 'kk'
          ? 'Желілік байланыс үзілді. Интернетті тексеріп қайта көріңіз немесе оқу сабақтарын ашыңыз.'
          : 'Ошибка соединения. Проверьте интернет и попробуйте снова или откройте учебные уроки.'
      );
    } finally {
      setIsLoading(false);
      setIsWaitingFirstToken(false);
    }
  };

  const handleResetChat = () => {
    setErrorMessage(null);
    setMessages([welcomeMessage(language)]);
  };

  useEffect(() => {
    if (prefilledPrompt.trim()) {
      const prompt = prefilledPrompt;
      onClearPrefilled();
      void sendMessage(prompt);
    }
  }, [prefilledPrompt]);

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

      {/* Conversation Area */}
      <div
        ref={conversationCardRef}
        className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5"
      >
        {messages.length > 1 && (
          <div className="flex justify-end pb-2 border-b border-slate-100">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleResetChat}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-[#0F294A] text-sm font-semibold cursor-pointer disabled:opacity-50 min-h-[40px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {language === 'kk' ? 'Жаңа диалог бастау' : 'Новый диалог'}
              </span>
            </button>
          </div>
        )}

        <div
          className="space-y-4 max-h-[540px] overflow-y-auto pr-1"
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

                  <div className="text-base leading-relaxed break-words">
                    {isUser ? msg.text : renderFormattedText(msg.text)}
                  </div>

                  {!isUser && msg.sources && msg.sources.length > 0 && (
                    <div className="pt-2 border-t border-blue-200/70 space-y-1.5">
                      <p className="text-xs font-bold text-[#0F294A]">
                        {language === 'kk'
                          ? 'Тексерілген дереккөздер:'
                          : 'Проверенные источники:'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {msg.sources.map((src, srcIdx) => (
                          <a
                            key={srcIdx}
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

                  {!isUser && isLastModel && !isLoading && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-blue-200/70">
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
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isWaitingFirstToken && (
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

        {/* Error Notice */}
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

      {/* Example Quick Questions (placed right below the chat so answers are always visible above) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-3">
        <p className="text-sm font-bold text-[#0F294A]">
          {language === 'kk'
            ? 'Мысал сұрақтар (басып көріңіз — жауап жоғарыда бірден шығады):'
            : 'Примеры вопросов (нажмите — ответ сразу появится выше):'}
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
    </div>
  );
};

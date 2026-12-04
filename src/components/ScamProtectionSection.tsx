import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  HelpCircle,
  PhoneOff,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SCAM_SCENARIOS } from '../data/egovAndScamData';
import { Language, LearningProgressState } from '../types';

interface ScamProtectionSectionProps {
  language: Language;
  progress: LearningProgressState;
  onRecordAnswer: (scenarioId: string, isCorrect: boolean) => void;
  onResetQuiz: () => void;
}

export const ScamProtectionSection: React.FC<ScamProtectionSectionProps> = ({
  language,
  progress,
  onRecordAnswer,
  onResetQuiz,
}) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<
    'scam' | 'safe' | 'unsure' | null
  >(null);

  const currentScenario =
    SCAM_SCENARIOS[scenarioIdx] ?? SCAM_SCENARIOS[0];

  const threatGuides = [
    {
      kk: 'Жалған банк қоңыраулары',
      ru: 'Ложные звонки из банка',
      descKk: '«Қауіпсіздік қызметіненбіз, атыңызға несие рәсімделді» деп қорқытып, SMS код сұрайды.',
      descRu: 'Пугают «оформлением кредита» и просят продиктовать SMS-код для отмены.',
    },
    {
      kk: 'Алаяқтық SMS хабарламалар',
      ru: 'Мошеннические SMS-сообщения',
      descKk: '«Шотыңыз бұғатталды» немесе «сыйлық ұттыңыз» деп бейтаныс нөмірден келеді.',
      descRu: 'Приходят с незнакомых номеров с текстом о блокировке счета или выигрыше.',
    },
    {
      kk: 'Күдікті сілтемелер',
      ru: 'Подозрительные ссылки',
      descKk: 'Ресми сайтқа ұқсас, бірақ соңында бөтен әріптері (.xyz, .top) бар сілтемеге кіргізеді.',
      descRu: 'Ведут на поддельные страницы со странными адресами (.xyz, .top) для кражи данных.',
    },
    {
      kk: 'Жалған жеткізу хабарламалары',
      ru: 'Фальшивая доставка посылок',
      descKk: '«Сәлемдемеңіз келді, 300 теңге төлеңіз» деп карта дерегін сұрайды.',
      descRu: 'Просят оплатить небольшую сумму за доставку и ввести реквизиты карты.',
    },
    {
      kk: 'Жалған инвестиция ұсыныстары',
      ru: 'Ложные инвестиции',
      descKk: '«Аз ақша салып, 3 күнде байып кетіңіз» деген жалған жарнамалар.',
      descRu: 'Обещают быстрый высокий доход от вложений в крупные компании или фонды.',
    },
    {
      kk: 'SMS растау кодын сұрау',
      ru: 'Запрос SMS-кода подтверждения',
      descKk: '1414 немесе банктен келген 4–6 санды кодты сұрау — ең басты алаяқтық белгісі.',
      descRu: 'Просьба продиктовать 4–6-значный код из SMS — главный признак мошенника.',
    },
    {
      kk: 'Құпиясөз бен карта дерегін алу',
      ru: 'Кража паролей и данных карты',
      descKk: 'Картаның артқы жағындағы 3 санды (CVV) немесе қосымша құпиясөзін ешкімге айтуға болмайды.',
      descRu: 'Никому нельзя сообщать 3 цифры с обратной стороны карты (CVV) и пароль.',
    },
  ];

  const handleSelectOption = (choice: 'scam' | 'safe' | 'unsure') => {
    setSelectedChoice(choice);
    const isCorrect =
      choice !== 'unsure' && choice === currentScenario.correctChoice;
    onRecordAnswer(currentScenario.id, isCorrect);
  };

  const handleNextScenario = () => {
    setSelectedChoice(null);
    setScenarioIdx((prev) => (prev + 1) % SCAM_SCENARIOS.length);
  };

  const handleRestart = () => {
    setSelectedChoice(null);
    setScenarioIdx(0);
    onResetQuiz();
  };

  const isCorrectChoice =
    selectedChoice !== null &&
    selectedChoice !== 'unsure' &&
    selectedChoice === currentScenario.correctChoice;

  return (
    <div className="space-y-8">
      {/* Main Heading & Permanent High-Contrast Warning */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#0F294A]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? '«Алаяқтардан қорған»'
                : '«Защита от мошенников»'}
            </h1>
            <p className="text-slate-700 text-base">
              {language === 'kk'
                ? 'Телефон және интернет алаяқтарын дер кезінде танып, өз қаражатыңызды қорғауды үйреніңіз.'
                : 'Научитесь вовремя распознавать телефонных и интернет-мошенников и защищать свои деньги.'}
            </p>
          </div>
        </div>

        <div
          role="alert"
          className="bg-red-50 border-2 border-red-300 rounded-2xl p-5 flex items-start gap-4"
        >
          <AlertOctagon className="w-8 h-8 text-[#B91C1C] shrink-0 mt-0.5" />
          <p className="text-lg sm:text-xl font-bold text-[#B91C1C] leading-snug">
            {language === 'kk'
              ? '«Ешкімге SMS кодын, банк құпиясөзін немесе карта деректерін бермеңіз!»'
              : '«Никому не передавайте SMS-коды, банковские пароли или данные вашей карты!»'}
          </p>
        </div>
      </div>

      {/* Interactive Feature: «БҰЛ — АЛАЯҚТЫҚ ПА?» */}
      <section className="bg-[#EFF6FF] border border-blue-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? '«БҰЛ — АЛАЯҚТЫҚ ПА?» Жаттығуы'
                : 'Тренажер «ЭТО МОШЕННИЧЕСТВО?»'}
            </h2>
            <p className="text-slate-700 text-base mt-1">
              {language === 'kk'
                ? 'Төмендегі мысал хабарламаны оқып, дұрыс шешім таңдаңыз:'
                : 'Прочитайте пример сообщения ниже и выберите правильное решение:'}
            </p>
          </div>

          <div className="bg-white border border-blue-200 rounded-xl px-4 py-2 font-mono tabular-nums text-sm font-bold text-[#0F294A]">
            {language === 'kk'
              ? `Мысал ${scenarioIdx + 1} / ${SCAM_SCENARIOS.length} · Ұпай: ${progress.scamQuizScore}`
              : `Пример ${scenarioIdx + 1} / ${SCAM_SCENARIOS.length} · Счет: ${progress.scamQuizScore}`}
          </div>
        </div>

        {/* Simulated Suspicious Message Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 font-semibold">
            <span>{currentScenario.channel}</span>
            <span aria-hidden="true">·</span>
            <span>{currentScenario.sender}</span>
          </div>
          <p className="text-lg sm:text-xl font-semibold text-[#0F294A] leading-relaxed">
            {currentScenario.message[language]}
          </p>
        </div>

        {/* 3 Choice Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            disabled={selectedChoice !== null}
            onClick={() => handleSelectOption('scam')}
            className={`px-5 py-4 rounded-2xl font-bold text-base border-2 transition-colors cursor-pointer disabled:cursor-default min-h-[56px] ${
              selectedChoice === 'scam'
                ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                : 'bg-white hover:bg-red-50 text-[#B91C1C] border-red-300'
            }`}
          >
            {language === 'kk'
              ? 'Алаяқтық болуы мүмкін'
              : 'Возможно, мошенничество'}
          </button>

          <button
            type="button"
            disabled={selectedChoice !== null}
            onClick={() => handleSelectOption('safe')}
            className={`px-5 py-4 rounded-2xl font-bold text-base border-2 transition-colors cursor-pointer disabled:cursor-default min-h-[56px] ${
              selectedChoice === 'safe'
                ? 'bg-[#15803D] text-white border-[#15803D]'
                : 'bg-white hover:bg-emerald-50 text-[#15803D] border-emerald-300'
            }`}
          >
            {language === 'kk'
              ? 'Қауіпсіз болуы мүмкін'
              : 'Возможно, безопасно'}
          </button>

          <button
            type="button"
            disabled={selectedChoice !== null}
            onClick={() => handleSelectOption('unsure')}
            className={`px-5 py-4 rounded-2xl font-bold text-base border-2 transition-colors cursor-pointer disabled:cursor-default min-h-[56px] ${
              selectedChoice === 'unsure'
                ? 'bg-[#0F294A] text-white border-[#0F294A]'
                : 'bg-white hover:bg-slate-100 text-[#0F294A] border-slate-300'
            }`}
          >
            {language === 'kk' ? 'Сенімді емеспін' : 'Не уверен(а)'}
          </button>
        </div>

        {/* Explanation after answer */}
        {selectedChoice !== null && (
          <div
            className={`rounded-2xl p-6 border-2 space-y-4 ${
              isCorrectChoice
                ? 'bg-emerald-50 border-emerald-300'
                : selectedChoice === 'unsure'
                ? 'bg-white border-blue-300'
                : 'bg-red-50 border-red-300'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrectChoice ? (
                <CheckCircle2 className="w-7 h-7 text-[#15803D] shrink-0 mt-0.5" />
              ) : selectedChoice === 'unsure' ? (
                <HelpCircle className="w-7 h-7 text-[#0F294A] shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-7 h-7 text-[#B91C1C] shrink-0 mt-0.5" />
              )}
              <div className="space-y-2">
                <p className="font-bold text-lg text-[#0F294A]">
                  {currentScenario.explanation[language]}
                </p>
                <p className="text-base text-slate-800 leading-relaxed">
                  <strong>
                    {language === 'kk' ? 'Не істеу керек: ' : 'Что нужно делать: '}
                  </strong>
                  {currentScenario.recommendedAction[language]}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleNextScenario}
                className="px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base cursor-pointer min-h-[48px]"
              >
                {language === 'kk' ? 'Келесі мысал' : 'Следующий пример'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#0F294A] font-bold text-base cursor-pointer min-h-[48px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{language === 'kk' ? 'Қайта бастау' : 'Начать заново'}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 7 Scam Types Educational Grid */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#0F294A]">
          {language === 'kk'
            ? 'Алаяқтықтың 7 негізгі түрі'
            : '7 основных видов мошенничества'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {threatGuides.map((item, idx) => (
            <div
              key={item.kk}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2"
            >
              <p className="font-display font-bold text-lg text-[#0F294A]">
                {idx + 1}. {language === 'kk' ? item.kk : item.ru}
              </p>
              <p className="text-slate-700 text-base leading-relaxed">
                {language === 'kk' ? item.descKk : item.descRu}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Emergency Safety Guide */}
      <section className="bg-white border-2 border-[#0F294A] rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <PhoneOff className="w-7 h-7 text-[#B91C1C]" />
          <h2 className="font-display text-2xl font-bold text-[#0F294A]">
            {language === 'kk'
              ? 'Шұғыл қауіпсіздік нұсқаулығы'
              : 'Экстренная памятка безопасности'}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-4">
            <p className="font-bold text-[#0F294A]">
              {language === 'kk'
                ? '1. Сөйлесуді дереу тоқтатыңыз'
                : '1. Немедленно прекратите разговор'}
            </p>
            <p className="text-sm text-slate-700 mt-1">
              {language === 'kk'
                ? 'Күдік туса, сыпайылық сақтап ақталмай-ақ тұтқаны қойыңыз.'
                : 'Если почувствовали сомнение или давление — сразу положите трубку.'}
            </p>
          </div>
          <div className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-4">
            <p className="font-bold text-[#0F294A]">
              {language === 'kk'
                ? '2. Ешқандай код немесе құпиясөз айтпаңыз'
                : '2. Не передавайте коды и пароли'}
            </p>
            <p className="text-sm text-slate-700 mt-1">
              {language === 'kk'
                ? 'SMS код, PIN, карта нөмірі мен CVV тек сізге ғана тиесілі.'
                : 'SMS-коды, ПИН, номер карты и CVV предназначены только для вас.'}
            </p>
          </div>
          <div className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-4">
            <p className="font-bold text-[#0F294A]">
              {language === 'kk'
                ? '3. Банкке ресми нөмірмен өзіңіз хабарласыңыз'
                : '3. Сами позвоните в банк по официальному номеру'}
            </p>
            <p className="text-sm text-slate-700 mt-1">
              {language === 'kk'
                ? 'Қоңырауды картаның артқы жағындағы немесе ресми қосымшадағы нөмірге шалыңыз.'
                : 'Наберите номер, указанный на обороте карты или в официальном приложении.'}
            </p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <p className="font-bold text-[#B91C1C]">
              {language === 'kk'
                ? '4. Егер ақша жоғалса — дереу 102-ге хабарласыңыз'
                : '4. Если деньги пропали — сразу звоните 102'}
            </p>
            <p className="text-sm text-slate-800 mt-1">
              {language === 'kk'
                ? 'Бірден банк арқылы картаны бұғаттап, жақын полиция бөліміне немесе 102 нөміріне хабар беріңіз.'
                : 'Срочно заблокируйте карту в банке и обратитесь в полицию по номеру 102.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

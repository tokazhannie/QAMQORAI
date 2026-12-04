import React, { useEffect, useState } from 'react';
import { CheckCircle2, HeartHandshake, HelpingHand, X } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CARE_HELP_TYPES,
  CARE_MAP_CONSTRAINTS,
  KYZYLORDA_DISTRICTS,
} from '../data/careMapData';
import { CareHelpType, CareOrganization, Language } from '../types';

function createDocId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now()}_${randomPart}`;
}

interface HelpRequestModalProps {
  language: Language;
  isOpen: boolean;
  organizations: CareOrganization[];
  preselectedOrganization?: CareOrganization | null;
  onClose: () => void;
}

export const HelpRequestModal: React.FC<HelpRequestModalProps> = ({
  language,
  isOpen,
  organizations,
  preselectedOrganization,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [helpType, setHelpType] = useState<CareHelpType>('food');
  const [comment, setComment] = useState('');
  const [selectedOrgKey, setSelectedOrgKey] = useState<string>('admin');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setErrorText('');
      if (preselectedOrganization) {
        setSelectedOrgKey(preselectedOrganization.id);
      } else {
        setSelectedOrgKey('admin');
      }
    }
  }, [isOpen, preselectedOrganization]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const cleanName = fullName.trim().slice(0, CARE_MAP_CONSTRAINTS.fullNameMax);
    const cleanPhone = phone.trim().slice(0, CARE_MAP_CONSTRAINTS.requestPhoneMax);
    const cleanLocation = location.trim().slice(0, CARE_MAP_CONSTRAINTS.locationMax);
    const cleanComment = comment.trim().slice(0, CARE_MAP_CONSTRAINTS.commentMax);

    if (cleanName.length < 2) {
      setErrorText(
        language === 'kk'
          ? 'Аты-жөніңізді толық енгізіңіз (кемінде 2 таңба).'
          : 'Введите ваше имя полностью (минимум 2 символа).',
      );
      return;
    }
    if (cleanPhone.length < 5) {
      setErrorText(
        language === 'kk'
          ? 'Байланыс телефоныңызды дұрыс енгізіңіз.'
          : 'Введите корректный контактный телефон.',
      );
      return;
    }
    if (cleanLocation.length < 2) {
      setErrorText(
        language === 'kk'
          ? 'Орналасқан жеріңізді (қала, аудан немесе көше) жазыңыз.'
          : 'Укажите ваше местоположение (город, район или улицу).',
      );
      return;
    }

    const chosenOrg =
      selectedOrgKey !== 'admin'
        ? organizations.find((o) => o.id === selectedOrgKey)
        : undefined;

    const targetOrganizationId =
      chosenOrg && chosenOrg.persistedInDb ? chosenOrg.id : '';
    const targetOrganizationName = (
      chosenOrg
        ? chosenOrg.name
        : language === 'kk'
          ? 'Жауапты әкімшілік / тексерілген ұйымдар'
          : 'Ответственный администратор / проверенные организации'
    ).slice(0, CARE_MAP_CONSTRAINTS.targetOrgNameMax);

    const reqId = createDocId('req');
    const path = `help_requests/${reqId}`;

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'help_requests', reqId), {
        fullName: cleanName,
        phone: cleanPhone,
        location: cleanLocation,
        helpType,
        comment: cleanComment,
        targetOrganizationId,
        targetOrganizationName,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setFullName('');
      setPhone('');
      setLocation('');
      setComment('');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        setErrorText(
          language === 'kk'
            ? 'Өтінішті жіберу мүмкін болмады. Интернет байланысын тексеріп, қайта көріңіз.'
            : 'Не удалось отправить заявку. Проверьте подключение и попробуйте снова.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl p-6 sm:p-8 shadow-xl my-8 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
              <HelpingHand className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <h2
                id="help-modal-title"
                className="font-display text-2xl font-bold text-[#0F294A]"
              >
                {language === 'kk' ? 'Маған көмек керек' : 'Мне нужна помощь'}
              </h2>
              <p className="text-sm text-slate-600">
                {language === 'kk'
                  ? 'Өтініш жауапты әкімшіге немесе таңдалған тексерілген ұйымға жіберіледі.'
                  : 'Заявка будет направлена администратору или выбранной проверенной организации.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'kk' ? 'Жабу' : 'Закрыть'}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto" />
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? 'Өтінішіңіз сәтті қабылданды!'
                : 'Ваша заявка успешно принята!'}
            </h3>
            <p className="text-base text-slate-700 leading-relaxed">
              {language === 'kk'
                ? 'Сіздің деректеріңіз қауіпсіз түрде жауапты әкімшіге жіберілді. Тексерілген әлеуметтік ұйым немесе үйлестіруші сізбен көрсетілген телефон арқылы хабарласады.'
                : 'Ваши данные безопасно переданы ответственному администратору. Проверенная организация или координатор свяжется с вами по указанному телефону.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[48px]"
            >
              {language === 'kk' ? 'Картаға оралу' : 'Вернуться к карте'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorText && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold">
                {errorText}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="help-fullname"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk' ? 'Аты-жөні *' : 'Имя и фамилия *'}
              </label>
              <input
                id="help-fullname"
                type="text"
                required
                maxLength={CARE_MAP_CONSTRAINTS.fullNameMax}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={
                  language === 'kk' ? 'Мысалы: Асқар Омарұлы' : 'Например: Аскар Омаров'
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[#0F294A] text-base min-h-[48px]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="help-phone"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk' ? 'Байланыс телефоны *' : 'Контактный телефон *'}
              </label>
              <input
                id="help-phone"
                type="tel"
                required
                maxLength={CARE_MAP_CONSTRAINTS.requestPhoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (7__) ___-__-__"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[#0F294A] text-base min-h-[48px]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="help-location"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk'
                  ? 'Орналасқан жері (қала/аудан, мекенжай) *'
                  : 'Местоположение (город/район, адрес) *'}
              </label>
              <input
                id="help-location"
                type="text"
                required
                maxLength={CARE_MAP_CONSTRAINTS.locationMax}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={
                  language === 'kk'
                    ? 'Мысалы: Қызылорда қ., Ақмешіт ш/а'
                    : 'Например: г. Кызылорда, мкр. Акмешит'
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[#0F294A] text-base min-h-[48px]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="help-type"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk'
                  ? 'Қандай көмек қажет? *'
                  : 'Какая помощь нужна? *'}
              </label>
              <select
                id="help-type"
                value={helpType}
                onChange={(e) => setHelpType(e.target.value as CareHelpType)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-[#0F294A] text-base min-h-[48px]"
              >
                {CARE_HELP_TYPES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label[language]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="help-target-org"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk'
                  ? 'Өтінішті қайда бағыттау керек?'
                  : 'Кому направить заявку?'}
              </label>
              <select
                id="help-target-org"
                value={selectedOrgKey}
                onChange={(e) => setSelectedOrgKey(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-[#0F294A] text-base min-h-[48px]"
              >
                <option value="admin">
                  {language === 'kk'
                    ? 'Жауапты әкімшіге (ең жақын тексерілген ұйымға жіберу)'
                    : 'Ответственному администратору (подберёт ближайшую организацию)'}
                </option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="help-comment"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk' ? 'Қысқаша түсініктеме' : 'Краткое пояснение'}
              </label>
              <textarea
                id="help-comment"
                rows={3}
                maxLength={CARE_MAP_CONSTRAINTS.commentMax}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  language === 'kk'
                    ? 'Қандай көмек қажет екенін қысқаша жазыңыз...'
                    : 'Кратко опишите, какая помощь вам нужна...'
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[#0F294A] text-base"
              />
            </div>

            <p className="text-xs text-slate-600">
              {language === 'kk'
                ? 'Жеке деректеріңіз картада жарияланбайды, тек жауапты әкімші мен тексерілген ұйымдарға көмек көрсету үшін беріледі.'
                : 'Ваши личные данные не публикуются на карте и доступны только администратору для организации помощи.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-5 py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white font-bold text-base cursor-pointer min-h-[50px]"
              >
                {submitting
                  ? language === 'kk'
                    ? 'Жіберілуде...'
                    : 'Отправка...'
                  : language === 'kk'
                    ? 'Өтінішті жіберу'
                    : 'Отправить заявку'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3.5 rounded-xl border border-slate-300 text-[#0F294A] hover:bg-slate-50 font-semibold text-base cursor-pointer min-h-[50px]"
              >
                {language === 'kk' ? 'Бас тарту' : 'Отмена'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

interface VolunteerSignupModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
}

export const VolunteerSignupModal: React.FC<VolunteerSignupModalProps> = ({
  language,
  isOpen,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [cityDistrict, setCityDistrict] = useState<string>('Қызылорда қаласы');
  const [helpTypes, setHelpTypes] = useState<CareHelpType[]>(['food']);
  const [availability, setAvailability] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setErrorText('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleHelpType = (id: CareHelpType) => {
    setHelpTypes((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id].slice(0, CARE_MAP_CONSTRAINTS.helpTypesMaxItems);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const cleanName = fullName.trim().slice(0, CARE_MAP_CONSTRAINTS.fullNameMax);
    const cleanPhone = phone.trim().slice(0, CARE_MAP_CONSTRAINTS.requestPhoneMax);
    const cleanDistrict = cityDistrict
      .trim()
      .slice(0, CARE_MAP_CONSTRAINTS.cityDistrictMax);
    const cleanAvailability = availability
      .trim()
      .slice(0, CARE_MAP_CONSTRAINTS.availabilityMax);

    if (cleanName.length < 2) {
      setErrorText(
        language === 'kk'
          ? 'Аты-жөніңізді енгізіңіз (кемінде 2 таңба).'
          : 'Введите имя и фамилию (минимум 2 символа).',
      );
      return;
    }
    if (cleanPhone.length < 5) {
      setErrorText(
        language === 'kk'
          ? 'Телефон нөміріңізді дұрыс енгізіңіз.'
          : 'Введите корректный номер телефона.',
      );
      return;
    }
    if (cleanAvailability.length < 2) {
      setErrorText(
        language === 'kk'
          ? 'Қай уақытта көмек көрсете алатыныңызды жазыңыз.'
          : 'Укажите, в какое время вы доступны для помощи.',
      );
      return;
    }

    const appId = createDocId('vol');
    const path = `volunteer_applications/${appId}`;

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'volunteer_applications', appId), {
        fullName: cleanName,
        phone: cleanPhone,
        cityDistrict: cleanDistrict,
        helpTypes,
        availability: cleanAvailability,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setFullName('');
      setPhone('');
      setAvailability('');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        setErrorText(
          language === 'kk'
            ? 'Өтінішті жіберу сәтсіз болды. Қайта тексеріп көріңіз.'
            : 'Не удалось отправить заявку волонтёра. Попробуйте снова.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="volunteer-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl p-6 sm:p-8 shadow-xl my-8 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-6 h-6 text-[#15803D]" />
            </div>
            <div>
              <h2
                id="volunteer-modal-title"
                className="font-display text-2xl font-bold text-[#0F294A]"
              >
                {language === 'kk'
                  ? 'Мен волонтер болғым келеді'
                  : 'Я хочу стать волонтёром'}
              </h2>
              <p className="text-sm text-slate-600">
                {language === 'kk'
                  ? 'Өтініш әкімшілік тексеруінен өткеннен кейін ғана картада көрсетіледі.'
                  : 'Волонтёры отображаются на карте только после проверки администратором.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'kk' ? 'Жабу' : 'Закрыть'}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto" />
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? 'Волонтерлік өтінішіңіз қабылданды!'
                : 'Заявка волонтёра принята!'}
            </h3>
            <p className="text-base text-slate-700 leading-relaxed">
              {language === 'kk'
                ? 'Өтінішіңіз әкімшіге жіберілді. Тексеруден өткеннен кейін ғана сіздің профиліңіз карта мен тізімде көрсетіледі.'
                : 'Ваша заявка отправлена администратору. Вы будете добавлены на карту и в список только после прохождения проверки.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[48px]"
            >
              {language === 'kk' ? 'Жақсы, оралу' : 'Хорошо, вернуться'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorText && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold">
                {errorText}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="vol-fullname"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk' ? 'Аты-жөні *' : 'Имя и фамилия *'}
              </label>
              <input
                id="vol-fullname"
                type="text"
                required
                maxLength={CARE_MAP_CONSTRAINTS.fullNameMax}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={
                  language === 'kk' ? 'Мысалы: Айгерім Сәбитқызы' : 'Например: Айгерим Сабитовна'
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[#0F294A] text-base min-h-[48px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="vol-phone"
                  className="block text-sm font-bold text-[#0F294A]"
                >
                  {language === 'kk' ? 'Телефон нөмірі *' : 'Номер телефона *'}
                </label>
                <input
                  id="vol-phone"
                  type="tel"
                  required
                  maxLength={CARE_MAP_CONSTRAINTS.requestPhoneMax}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 (7__) ___-__-__"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[#0F294A] text-base min-h-[48px]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="vol-city"
                  className="block text-sm font-bold text-[#0F294A]"
                >
                  {language === 'kk' ? 'Қаласы / ауданы *' : 'Город / район *'}
                </label>
                <select
                  id="vol-city"
                  value={cityDistrict}
                  onChange={(e) => setCityDistrict(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-[#0F294A] text-base min-h-[48px]"
                >
                  {KYZYLORDA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label[language]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-[#0F294A]">
                {language === 'kk'
                  ? 'Қандай көмек көрсете аласыз? *'
                  : 'Какую помощь вы готовы оказывать? *'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CARE_HELP_TYPES.map((item) => {
                  const checked = helpTypes.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors min-h-[48px] ${
                        checked
                          ? 'bg-emerald-50 border-[#15803D] text-[#0F294A]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleHelpType(item.id)}
                        className="w-5 h-5 accent-[#15803D] shrink-0"
                      />
                      <span className="text-sm font-semibold">{item.label[language]}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vol-availability"
                className="block text-sm font-bold text-[#0F294A]"
              >
                {language === 'kk'
                  ? 'Қай уақытта қолжетімдісіз? *'
                  : 'В какое время вы доступны? *'}
              </label>
              <input
                id="vol-availability"
                type="text"
                required
                maxLength={CARE_MAP_CONSTRAINTS.availabilityMax}
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                placeholder={
                  language === 'kk'
                    ? 'Мысалы: Сенбі–Жексенбі 10:00–17:00 немесе кешкі уақыт'
                    : 'Например: Сб–Вс 10:00–17:00 или вечернее время'
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[#0F294A] text-base min-h-[48px]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-5 py-3.5 rounded-xl bg-[#0F294A] hover:bg-[#163A66] disabled:opacity-60 text-white font-bold text-base cursor-pointer min-h-[50px]"
              >
                {submitting
                  ? language === 'kk'
                    ? 'Жіберілуде...'
                    : 'Отправка...'
                  : language === 'kk'
                    ? 'Волонтер болуға өтініш беру'
                    : 'Подать заявку волонтёра'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3.5 rounded-xl border border-slate-300 text-[#0F294A] hover:bg-slate-50 font-semibold text-base cursor-pointer min-h-[50px]"
              >
                {language === 'kk' ? 'Бас тарту' : 'Отмена'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

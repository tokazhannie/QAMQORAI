import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  checkIsAdminUser,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  CARE_CATEGORIES,
  CARE_HELP_TYPE_MAP,
  CARE_MAP_CONSTRAINTS,
  KYZYLORDA_DISTRICTS,
  SAMPLE_CARE_ORGANIZATIONS,
} from '../data/careMapData';
import {
  CareCategory,
  CareOrganization,
  HelpRequestRecord,
  KyzylordaDistrict,
  Language,
  VolunteerApplicationRecord,
} from '../types';

interface CareMapAdminPanelProps {
  language: Language;
  user: User | null;
  authReady: boolean;
  organizations: CareOrganization[];
  pickedCoords: { lat: number; lng: number } | null;
  pickMode: boolean;
  onTogglePickMode: (enabled: boolean) => void;
  onClosePanel: () => void;
}

function maskVolunteerPublicName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Волонтер';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

export const CareMapAdminPanel: React.FC<CareMapAdminPanelProps> = ({
  language,
  user,
  authReady,
  organizations,
  pickedCoords,
  pickMode,
  onTogglePickMode,
  onClosePanel,
}) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'requests' | 'volunteers' | 'orgs'>(
    'requests',
  );
  const [helpRequests, setHelpRequests] = useState<HelpRequestRecord[]>([]);
  const [volunteerApps, setVolunteerApps] = useState<VolunteerApplicationRecord[]>(
    [],
  );
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // New/Edit Organization Form State
  const [editingOrgId, setEditingOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState('');
  const [orgCategory, setOrgCategory] = useState<CareCategory>('charity');
  const [orgDistrict, setOrgDistrict] =
    useState<KyzylordaDistrict>('Қызылорда қаласы');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgLat, setOrgLat] = useState('44.8488');
  const [orgLng, setOrgLng] = useState('65.4823');
  const [orgPhone, setOrgPhone] = useState('');
  const [orgHours, setOrgHours] = useState('');
  const [orgServices, setOrgServices] = useState('');
  const [orgBeneficiaries, setOrgBeneficiaries] = useState('');
  const [orgWebsite, setOrgWebsite] = useState('');
  const [orgLogo, setOrgLogo] = useState('');
  const [orgIsSample, setOrgIsSample] = useState(false);
  const [savingOrg, setSavingOrg] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!authReady) return;
    if (!user) {
      setIsAdmin(false);
      return;
    }
    setCheckingAdmin(true);
    void checkIsAdminUser(user).then((res) => {
      if (!cancelled) {
        setIsAdmin(res);
        setCheckingAdmin(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user, authReady]);

  useEffect(() => {
    if (pickedCoords) {
      setOrgLat(String(pickedCoords.lat));
      setOrgLng(String(pickedCoords.lng));
      onTogglePickMode(false);
    }
  }, [pickedCoords, onTogglePickMode]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setHelpRequests([]);
      setVolunteerApps([]);
      return;
    }

    const reqQuery = query(
      collection(db, 'help_requests'),
      orderBy('createdAt', 'desc'),
    );
    const unsubReqs = onSnapshot(
      reqQuery,
      (snap) => {
        const list: HelpRequestRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fullName: String(data.fullName || ''),
            phone: String(data.phone || ''),
            location: String(data.location || ''),
            helpType: data.helpType || 'other',
            comment: String(data.comment || ''),
            targetOrganizationId: String(data.targetOrganizationId || ''),
            targetOrganizationName: String(data.targetOrganizationName || ''),
            status: data.status || 'pending',
            createdAtMs: data.createdAt?.toMillis?.() ?? undefined,
          };
        });
        setHelpRequests(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'help_requests');
      },
    );

    const volQuery = query(
      collection(db, 'volunteer_applications'),
      orderBy('createdAt', 'desc'),
    );
    const unsubVols = onSnapshot(
      volQuery,
      (snap) => {
        const list: VolunteerApplicationRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fullName: String(data.fullName || ''),
            phone: String(data.phone || ''),
            cityDistrict: String(data.cityDistrict || ''),
            helpTypes: Array.isArray(data.helpTypes) ? data.helpTypes : ['other'],
            availability: String(data.availability || ''),
            status: data.status || 'pending',
            createdAtMs: data.createdAt?.toMillis?.() ?? undefined,
          };
        });
        setVolunteerApps(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'volunteer_applications');
      },
    );

    return () => {
      unsubReqs();
      unsubVols();
    };
  }, [authReady, user, isAdmin]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign-In failed:', error);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onTogglePickMode(false);
  };

  const handleUpdateRequestStatus = async (
    reqId: string,
    status: HelpRequestRecord['status'],
    forwardOrg?: CareOrganization,
  ) => {
    const path = `help_requests/${reqId}`;
    try {
      await updateDoc(doc(db, 'help_requests', reqId), {
        status,
        ...(forwardOrg
          ? {
              targetOrganizationId: forwardOrg.persistedInDb ? forwardOrg.id : '',
              targetOrganizationName: forwardOrg.name.slice(
                0,
                CARE_MAP_CONSTRAINTS.targetOrgNameMax,
              ),
            }
          : {}),
        updatedAt: serverTimestamp(),
      });
      setFeedbackMsg(
        language === 'kk' ? 'Өтініш күйі жаңартылды.' : 'Статус заявки обновлён.',
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteRequest = async (reqId: string) => {
    const path = `help_requests/${reqId}`;
    try {
      await deleteDoc(doc(db, 'help_requests', reqId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleApproveVolunteer = async (app: VolunteerApplicationRecord) => {
    const districtPreset =
      KYZYLORDA_DISTRICTS.find((d) => d.id === app.cityDistrict) ||
      KYZYLORDA_DISTRICTS[0];
    const batch = writeBatch(db);
    batch.update(doc(db, 'volunteer_applications', app.id), {
      status: 'approved',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'approved_volunteers', app.id), {
      displayName: maskVolunteerPublicName(app.fullName).slice(0, 80),
      cityDistrict: app.cityDistrict.slice(
        0,
        CARE_MAP_CONSTRAINTS.cityDistrictMax,
      ),
      lat: districtPreset.lat,
      lng: districtPreset.lng,
      helpTypes: app.helpTypes.slice(0, CARE_MAP_CONSTRAINTS.helpTypesMaxItems),
      availability: app.availability.slice(
        0,
        CARE_MAP_CONSTRAINTS.availabilityMax,
      ),
      isSample: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      setFeedbackMsg(
        language === 'kk'
          ? 'Волонтер тексеруден өтті және картаға қосылды!'
          : 'Волонтёр подтверждён и добавлен на карту!',
      );
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `approved_volunteers/${app.id}`,
      );
    }
  };

  const handleRejectVolunteer = async (appId: string) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'volunteer_applications', appId), {
      status: 'rejected',
      updatedAt: serverTimestamp(),
    });
    batch.delete(doc(db, 'approved_volunteers', appId));
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `volunteer_applications/${appId}`,
      );
    }
  };

  const resetOrgForm = () => {
    setEditingOrgId(null);
    setOrgName('');
    setOrgCategory('charity');
    setOrgDistrict('Қызылорда қаласы');
    setOrgAddress('');
    setOrgLat('44.8488');
    setOrgLng('65.4823');
    setOrgPhone('');
    setOrgHours('');
    setOrgServices('');
    setOrgBeneficiaries('');
    setOrgWebsite('');
    setOrgLogo('');
    setOrgIsSample(false);
    onTogglePickMode(false);
  };

  const handleEditOrganization = (org: CareOrganization) => {
    setActiveTab('orgs');
    setEditingOrgId(org.persistedInDb ? org.id : null);
    setOrgName(org.name);
    setOrgCategory(org.category);
    setOrgDistrict(org.district);
    setOrgAddress(org.address);
    setOrgLat(String(org.lat));
    setOrgLng(String(org.lng));
    setOrgPhone(org.phone);
    setOrgHours(org.workingHours);
    setOrgServices(org.services.join(', '));
    setOrgBeneficiaries(org.beneficiaries);
    setOrgWebsite(org.websiteUrl);
    setOrgLogo(org.logoUrl);
    setOrgIsSample(false);
  };

  const handleSaveOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = Number(orgLat);
    const lngNum = Number(orgLng);
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) return;

    const servicesArr = orgServices
      .split(',')
      .map((s) => s.trim().slice(0, CARE_MAP_CONSTRAINTS.serviceItemMax))
      .filter(Boolean)
      .slice(0, CARE_MAP_CONSTRAINTS.servicesMaxItems);

    const orgId =
      editingOrgId ||
      `org_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const path = `care_organizations/${orgId}`;
    setSavingOrg(true);

    try {
      if (editingOrgId) {
        await updateDoc(doc(db, 'care_organizations', editingOrgId), {
          name: orgName.trim().slice(0, CARE_MAP_CONSTRAINTS.orgNameMax),
          category: orgCategory,
          district: orgDistrict,
          address: orgAddress.trim().slice(0, CARE_MAP_CONSTRAINTS.addressMax),
          lat: latNum,
          lng: lngNum,
          phone: orgPhone.trim().slice(0, CARE_MAP_CONSTRAINTS.phoneMax),
          workingHours: orgHours
            .trim()
            .slice(0, CARE_MAP_CONSTRAINTS.workingHoursMax),
          services: servicesArr,
          beneficiaries: orgBeneficiaries
            .trim()
            .slice(0, CARE_MAP_CONSTRAINTS.beneficiariesMax),
          websiteUrl: orgWebsite
            .trim()
            .slice(0, CARE_MAP_CONSTRAINTS.websiteUrlMax),
          logoUrl: orgLogo.trim().slice(0, CARE_MAP_CONSTRAINTS.logoUrlMax),
          isSample: orgIsSample,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'care_organizations', orgId), {
          name: orgName.trim().slice(0, CARE_MAP_CONSTRAINTS.orgNameMax),
          category: orgCategory,
          district: orgDistrict,
          address: orgAddress.trim().slice(0, CARE_MAP_CONSTRAINTS.addressMax),
          lat: latNum,
          lng: lngNum,
          phone: orgPhone.trim().slice(0, CARE_MAP_CONSTRAINTS.phoneMax),
          workingHours: orgHours
            .trim()
            .slice(0, CARE_MAP_CONSTRAINTS.workingHoursMax),
          services: servicesArr,
          beneficiaries: orgBeneficiaries
            .trim()
            .slice(0, CARE_MAP_CONSTRAINTS.beneficiariesMax),
          websiteUrl: orgWebsite
            .trim()
            .slice(0, CARE_MAP_CONSTRAINTS.websiteUrlMax),
          logoUrl: orgLogo.trim().slice(0, CARE_MAP_CONSTRAINTS.logoUrlMax),
          isSample: orgIsSample,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      resetOrgForm();
      setFeedbackMsg(
        language === 'kk'
          ? 'Ұйым дерекқорда сәтті сақталды.'
          : 'Организация успешно сохранена в базе данных.',
      );
    } catch (error) {
      handleFirestoreError(
        error,
        editingOrgId ? OperationType.UPDATE : OperationType.CREATE,
        path,
      );
    } finally {
      setSavingOrg(false);
    }
  };

  const handleSeedSamples = async () => {
    const batch = writeBatch(db);
    SAMPLE_CARE_ORGANIZATIONS.forEach((sample) => {
      batch.set(doc(db, 'care_organizations', sample.id), {
        name: sample.name.slice(0, CARE_MAP_CONSTRAINTS.orgNameMax),
        category: sample.category,
        district: sample.district,
        address: sample.address.slice(0, CARE_MAP_CONSTRAINTS.addressMax),
        lat: sample.lat,
        lng: sample.lng,
        phone: sample.phone,
        workingHours: sample.workingHours,
        services: sample.services,
        beneficiaries: sample.beneficiaries,
        websiteUrl: sample.websiteUrl,
        logoUrl: sample.logoUrl,
        isSample: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    try {
      await batch.commit();
      setFeedbackMsg(
        language === 'kk'
          ? 'Бастапқы үлгі ұйымдар дерекқорға жүктелді.'
          : 'Начальные примеры организаций загружены в базу данных.',
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'care_organizations');
    }
  };

  const handleDeleteOrganization = async (orgId: string) => {
    const path = `care_organizations/${orgId}`;
    try {
      await deleteDoc(doc(db, 'care_organizations', orgId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <section className="bg-white border-2 border-[#0F294A]/20 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-[#0F294A]" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {language === 'kk'
                ? 'Қамқорлық картасы — Әкімші панелі'
                : 'Карта заботы — Панель администратора'}
            </h3>
            <p className="text-sm text-slate-600">
              {language === 'kk'
                ? 'Көмек өтініштерін өңдеу, волонтерлерді тексеру және ұйымдарды басқару.'
                : 'Обработка заявок о помощи, проверка волонтёров и управление организациями.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0F294A] hover:bg-slate-50 cursor-pointer min-h-[42px]"
            >
              <LogOut className="w-4 h-4" />
              <span>{language === 'kk' ? 'Шығу' : 'Выйти'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClosePanel}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 cursor-pointer min-h-[42px] min-w-[42px] flex items-center justify-center"
            aria-label={language === 'kk' ? 'Жабу' : 'Закрыть'}
          >
            <X className="w-5 h-5 text-[#0F294A]" />
          </button>
        </div>
      </div>

      {!user ? (
        <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-6 text-center space-y-4">
          <p className="text-base font-semibold text-[#0F294A]">
            {language === 'kk'
              ? 'Өтініштер мен волонтерлерді басқару үшін Google аккаунтымен әкімші ретінде кіріңіз.'
              : 'Войдите через Google аккаунт администратора для управления заявками и организациями.'}
          </p>
          <button
            type="button"
            onClick={handleSignIn}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base cursor-pointer min-h-[48px]"
          >
            <LogIn className="w-5 h-5" />
            <span>
              {language === 'kk'
                ? 'Google арқылы кіру'
                : 'Войти через Google'}
            </span>
          </button>
        </div>
      ) : checkingAdmin ? (
        <p className="text-slate-700 font-semibold py-4">
          {language === 'kk' ? 'Құқықтар тексерілуде...' : 'Проверка прав...'}
        </p>
      ) : !isAdmin ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-amber-950 space-y-2">
          <p className="font-bold">
            {language === 'kk'
              ? 'Бұл аккаунтқа әкімші құқығы берілмеген.'
              : 'У этого аккаунта нет прав администратора.'}
          </p>
          <p className="text-sm">
            {user.email} —{' '}
            {language === 'kk'
              ? 'Тек расталған әкімші аккаунты өтініштерді көріп, волонтерлерді бекіте алады.'
              : 'Только подтверждённый администратор может просматривать заявки и проверять волонтёров.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {feedbackMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                {feedbackMsg}
              </span>
              <button
                type="button"
                onClick={() => setFeedbackMsg('')}
                className="text-xs underline cursor-pointer"
              >
                OK
              </button>
            </div>
          )}

          {/* Admin Sub-tabs */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('requests')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer min-h-[44px] ${
                activeTab === 'requests'
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>
                {language === 'kk'
                  ? `Көмек өтініштері (${helpRequests.length})`
                  : `Заявки о помощи (${helpRequests.length})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('volunteers')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer min-h-[44px] ${
                activeTab === 'volunteers'
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>
                {language === 'kk'
                  ? `Волонтер өтінімдері (${volunteerApps.length})`
                  : `Заявки волонтёров (${volunteerApps.length})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orgs')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer min-h-[44px] ${
                activeTab === 'orgs'
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-[#EFF6FF] text-[#0F294A] border border-blue-200'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>
                {language === 'kk'
                  ? 'Ұйымдарды басқару'
                  : 'Управление организациями'}
              </span>
            </button>
          </div>

          {activeTab === 'requests' && (
            <div className="space-y-3">
              {helpRequests.length === 0 ? (
                <p className="text-slate-600 text-base py-4">
                  {language === 'kk'
                    ? 'Әзірге жаңа көмек өтініштері түскен жоқ.'
                    : 'Новых заявок о помощи пока нет.'}
                </p>
              ) : (
                helpRequests.map((req) => (
                  <div
                    key={req.id}
                    className="border border-slate-200 rounded-2xl p-4 space-y-2.5 bg-[#FAF9F6]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-base text-[#0F294A]">
                        {req.fullName} —{' '}
                        <a
                          href={`tel:${req.phone}`}
                          className="text-[#15803D] underline"
                        >
                          {req.phone}
                        </a>
                      </p>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#0F294A]">
                        {req.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">
                      <strong>
                        {language === 'kk' ? 'Көмек түрі:' : 'Тип помощи:'}
                      </strong>{' '}
                      {CARE_HELP_TYPE_MAP[req.helpType]?.label[language] ||
                        req.helpType}{' '}
                      | <strong>{language === 'kk' ? 'Жері:' : 'Адрес:'}</strong>{' '}
                      {req.location}
                    </p>
                    {req.comment && (
                      <p className="text-sm text-slate-700">{req.comment}</p>
                    )}
                    <p className="text-xs text-slate-600">
                      {language === 'kk' ? 'Бағытталды:' : 'Направлено:'}{' '}
                      {req.targetOrganizationName}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRequestStatus(req.id, 'forwarded')
                        }
                        className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-bold text-[#0F294A] cursor-pointer"
                      >
                        {language === 'kk'
                          ? 'Ұйымға жолданды'
                          : 'Передано в организацию'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRequestStatus(req.id, 'completed')
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#15803D] cursor-pointer"
                      >
                        {language === 'kk' ? 'Орындалды' : 'Выполнено'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRequest(req.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 cursor-pointer"
                      >
                        {language === 'kk' ? 'Өшіру' : 'Удалить'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'volunteers' && (
            <div className="space-y-3">
              {volunteerApps.length === 0 ? (
                <p className="text-slate-600 text-base py-4">
                  {language === 'kk'
                    ? 'Волонтер болуға өтініштер әзірге жоқ.'
                    : 'Заявок от волонтёров пока нет.'}
                </p>
              ) : (
                volunteerApps.map((app) => (
                  <div
                    key={app.id}
                    className="border border-slate-200 rounded-2xl p-4 space-y-2.5 bg-[#FAF9F6]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-base text-[#0F294A]">
                        {app.fullName} —{' '}
                        <a
                          href={`tel:${app.phone}`}
                          className="text-[#15803D] underline"
                        >
                          {app.phone}
                        </a>
                      </p>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#0F294A]">
                        {app.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">
                      <strong>
                        {language === 'kk' ? 'Қала/аудан:' : 'Город/район:'}
                      </strong>{' '}
                      {app.cityDistrict} |{' '}
                      <strong>
                        {language === 'kk' ? 'Уақыты:' : 'Время:'}
                      </strong>{' '}
                      {app.availability}
                    </p>
                    <p className="text-sm text-slate-700">
                      {app.helpTypes
                        .map(
                          (ht) =>
                            CARE_HELP_TYPE_MAP[ht]?.label[language] || ht,
                        )
                        .join(', ')}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {app.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleApproveVolunteer(app)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>
                            {language === 'kk'
                              ? 'Тексерілді — картаға шығару'
                              : 'Одобрить — показать на карте'}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRejectVolunteer(app.id)}
                        className="px-3.5 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 cursor-pointer"
                      >
                        {language === 'kk'
                          ? 'Қабылдамау / алып тастау'
                          : 'Отклонить / убрать с карты'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'orgs' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-display font-bold text-lg text-[#0F294A]">
                  {editingOrgId
                    ? language === 'kk'
                      ? 'Ұйымды өңдеу'
                      : 'Редактировать организацию'
                    : language === 'kk'
                      ? 'Жаңа ұйым қосу'
                      : 'Добавить новую организацию'}
                </h4>
                <button
                  type="button"
                  onClick={handleSeedSamples}
                  className="px-4 py-2 rounded-xl bg-[#EFF6FF] border border-blue-200 text-xs font-bold text-[#0F294A] hover:bg-blue-100 cursor-pointer"
                >
                  {language === 'kk'
                    ? 'Бастапқы үлгі деректерді базаға жүктеу'
                    : 'Загрузить стартовые примеры в базу'}
                </button>
              </div>

              <form
                onSubmit={handleSaveOrganization}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#FAF9F6] p-4 rounded-2xl border border-slate-200"
              >
                <input
                  type="text"
                  required
                  maxLength={CARE_MAP_CONSTRAINTS.orgNameMax}
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Ұйымның толық атауы *'
                      : 'Полное название организации *'
                  }
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <select
                  value={orgCategory}
                  onChange={(e) =>
                    setOrgCategory(e.target.value as CareCategory)
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {CARE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.label[language]}
                    </option>
                  ))}
                </select>
                <select
                  value={orgDistrict}
                  onChange={(e) => {
                    const nextDist = e.target.value as KyzylordaDistrict;
                    setOrgDistrict(nextDist);
                    const preset = KYZYLORDA_DISTRICTS.find(
                      (d) => d.id === nextDist,
                    );
                    if (preset && !editingOrgId) {
                      setOrgLat(String(preset.lat));
                      setOrgLng(String(preset.lng));
                    }
                  }}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {KYZYLORDA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label[language]}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  maxLength={CARE_MAP_CONSTRAINTS.addressMax}
                  value={orgAddress}
                  onChange={(e) => setOrgAddress(e.target.value)}
                  placeholder={
                    language === 'kk' ? 'Мекенжайы *' : 'Адрес *'
                  }
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={orgLat}
                    onChange={(e) => setOrgLat(e.target.value)}
                    placeholder="Lat"
                    className="w-1/2 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={orgLng}
                    onChange={(e) => setOrgLng(e.target.value)}
                    placeholder="Lng"
                    className="w-1/2 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePickMode(!pickMode)}
                  className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${
                    pickMode
                      ? 'bg-[#15803D] text-white'
                      : 'bg-white border border-blue-300 text-[#0F294A]'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  <span>
                    {pickMode
                      ? language === 'kk'
                        ? 'Картаны басыңыз...'
                        : 'Нажмите на карту...'
                      : language === 'kk'
                        ? 'Картадан орнын таңдау'
                        : 'Выбрать точку на карте'}
                  </span>
                </button>
                <input
                  type="text"
                  maxLength={CARE_MAP_CONSTRAINTS.phoneMax}
                  value={orgPhone}
                  onChange={(e) => setOrgPhone(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Телефоны (бос қалса — «Ақпарат нақтылануда»)'
                      : 'Телефон (если пусто — «Ақпарат нақтылануда»)'
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  maxLength={CARE_MAP_CONSTRAINTS.workingHoursMax}
                  value={orgHours}
                  onChange={(e) => setOrgHours(e.target.value)}
                  placeholder={
                    language === 'kk' ? 'Жұмыс уақыты' : 'Режим работы'
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={orgServices}
                  onChange={(e) => setOrgServices(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Көрсететін көмегі (үтірмен бөліңіз)'
                      : 'Виды помощи (через запятую)'
                  }
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  maxLength={CARE_MAP_CONSTRAINTS.beneficiariesMax}
                  value={orgBeneficiaries}
                  onChange={(e) => setOrgBeneficiaries(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Кімдерге көмек көрсетеді'
                      : 'Кому оказывается помощь'
                  }
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="url"
                  maxLength={CARE_MAP_CONSTRAINTS.websiteUrlMax}
                  value={orgWebsite}
                  onChange={(e) => setOrgWebsite(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Ресми сайты немесе әлеуметтік желісі (https://...)'
                      : 'Официальный сайт или соцсеть (https://...)'
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="url"
                  maxLength={CARE_MAP_CONSTRAINTS.logoUrlMax}
                  value={orgLogo}
                  onChange={(e) => setOrgLogo(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Логотип/сурет сілтемесі (міндетті емес)'
                      : 'Ссылка на логотип/фото (необязательно)'
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={savingOrg}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {savingOrg
                        ? '...'
                        : editingOrgId
                          ? language === 'kk'
                            ? 'Өзгерісті сақтау'
                            : 'Сохранить изменения'
                          : language === 'kk'
                            ? 'Ұйымды қосу'
                            : 'Добавить организацию'}
                    </span>
                  </button>
                  {editingOrgId && (
                    <button
                      type="button"
                      onClick={resetOrgForm}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold cursor-pointer"
                    >
                      {language === 'kk' ? 'Болдырмау' : 'Отмена'}
                    </button>
                  )}
                </div>
              </form>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {organizations
                  .filter((o) => o.persistedInDb)
                  .map((org) => (
                    <div
                      key={org.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-white"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#0F294A]">
                          {org.name}
                        </p>
                        <p className="text-xs text-slate-600">
                          {org.district} · {org.address}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditOrganization(org)}
                          className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#0F294A] text-xs font-bold cursor-pointer"
                        >
                          {language === 'kk' ? 'Өңдеу' : 'Изменить'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrganization(org.id)}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-700 cursor-pointer"
                          aria-label={language === 'kk' ? 'Өшіру' : 'Удалить'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

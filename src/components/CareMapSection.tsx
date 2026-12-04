import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Clock,
  ExternalLink,
  Filter,
  Globe,
  Heart,
  HeartHandshake,
  HelpingHand,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, getDocs, query } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  calculateDistanceKm,
  CARE_CATEGORIES,
  CARE_CATEGORY_MAP,
  CARE_HELP_TYPE_MAP,
  CARE_HELP_TYPES,
  CARE_SEARCH_EXAMPLES,
  KYZYLORDA_DISTRICTS,
  SAMPLE_CARE_ORGANIZATIONS,
} from '../data/careMapData';
import {
  ApprovedVolunteer,
  CareCategory,
  CareHelpType,
  CareOrganization,
  KyzylordaDistrict,
  Language,
} from '../types';
import { CareMapAdminPanel } from './CareMapAdminPanel';
import { HelpRequestModal, VolunteerSignupModal } from './CareMapModals';
import { FirestoreErrorBoundary } from './FirestoreErrorBoundary';
import { LeafletCareMap } from './LeafletCareMap';

interface CareMapSectionProps {
  language: Language;
}

function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const CareMapSection: React.FC<CareMapSectionProps> = ({ language }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [dbOrganizations, setDbOrganizations] = useState<CareOrganization[]>([]);
  const [approvedVolunteers, setApprovedVolunteers] = useState<
    ApprovedVolunteer[]
  >([]);
  const [loadingData, setLoadingData] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | CareCategory | 'volunteers_only'
  >('all');
  const [selectedDistrict, setSelectedDistrict] = useState<
    'all' | KyzylordaDistrict
  >('Қызылорда қаласы');
  const [selectedHelpType, setSelectedHelpType] = useState<'all' | CareHelpType>(
    'all',
  );

  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoStatusMessage, setGeoStatusMessage] = useState('');
  const [sortByNearest, setSortByNearest] = useState(false);

  const [selectedOrg, setSelectedOrg] = useState<CareOrganization | null>(null);
  const [selectedVolunteer, setSelectedVolunteer] =
    useState<ApprovedVolunteer | null>(null);
  const [logoLoadError, setLogoLoadError] = useState(false);

  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [helpModalTargetOrg, setHelpModalTargetOrg] =
    useState<CareOrganization | null>(null);
  const [volunteerModalOpen, setVolunteerModalOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const [pickMode, setPickMode] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [mapCenter, setMapCenter] = useState<[number, number]>([
    44.8488, 65.4823,
  ]);
  const [mapZoom, setMapZoom] = useState<number>(12);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const loadPublicCareDirectory = useCallback(async () => {
    setLoadingData(true);
    try {
      const orgSnap = await getDocs(query(collection(db, 'care_organizations')));
      const loadedOrgs: CareOrganization[] = orgSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          category: (data.category as CareCategory) || 'public_assoc',
          district:
            (data.district as KyzylordaDistrict) || 'Қызылорда қаласы',
          address: String(data.address || ''),
          lat: typeof data.lat === 'number' ? data.lat : 44.8488,
          lng: typeof data.lng === 'number' ? data.lng : 65.4823,
          phone: String(data.phone || ''),
          workingHours: String(data.workingHours || ''),
          services: Array.isArray(data.services)
            ? data.services.map((s) => String(s))
            : [],
          beneficiaries: String(data.beneficiaries || ''),
          websiteUrl: String(data.websiteUrl || ''),
          logoUrl: String(data.logoUrl || ''),
          isSample: Boolean(data.isSample),
          persistedInDb: true,
        };
      });
      setDbOrganizations(loadedOrgs);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'care_organizations');
    }

    try {
      const volSnap = await getDocs(
        query(collection(db, 'approved_volunteers')),
      );
      const loadedVols: ApprovedVolunteer[] = volSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          displayName: String(data.displayName || ''),
          cityDistrict: String(data.cityDistrict || 'Қызылорда қаласы'),
          lat: typeof data.lat === 'number' ? data.lat : 44.8488,
          lng: typeof data.lng === 'number' ? data.lng : 65.4823,
          helpTypes: Array.isArray(data.helpTypes)
            ? (data.helpTypes as CareHelpType[])
            : ['other'],
          availability: String(data.availability || ''),
          isSample: Boolean(data.isSample),
        };
      });
      setApprovedVolunteers(loadedVols);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'approved_volunteers');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicCareDirectory();
  }, [loadPublicCareDirectory]);

  const activeOrganizations = useMemo(() => {
    return dbOrganizations.length > 0
      ? dbOrganizations
      : SAMPLE_CARE_ORGANIZATIONS;
  }, [dbOrganizations]);

  const handleDistrictChange = (nextDistrict: 'all' | KyzylordaDistrict) => {
    setSelectedDistrict(nextDistrict);
    if (nextDistrict === 'all') {
      setMapCenter([45.1, 64.5]);
      setMapZoom(7);
    } else {
      const preset = KYZYLORDA_DISTRICTS.find((d) => d.id === nextDistrict);
      if (preset) {
        setMapCenter([preset.lat, preset.lng]);
        setMapZoom(preset.zoom);
      }
    }
  };

  const handleRequestNearest = () => {
    setGeoStatusMessage('');
    if (!('geolocation' in navigator)) {
      setGeoStatusMessage(
        language === 'kk'
          ? 'Құрылғыңызда орналасуды анықтау қолдау көрсетілмейді. Ауданды қолмен таңдай аласыз.'
          : 'Геолокация не поддерживается в вашем браузере. Вы можете выбрать район вручную.',
      );
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(coords);
        setSortByNearest(true);
        setSelectedDistrict('all');
        setMapCenter([coords.lat, coords.lng]);
        setMapZoom(13);
        setGeoLoading(false);
        setGeoStatusMessage(
          language === 'kk'
            ? 'Орналасқан жеріңіз анықталды — ең жақын ұйымдар жоғарыда көрсетілді.'
            : 'Местоположение определено — ближайшие организации показаны первыми.',
        );
      },
      () => {
        setGeoLoading(false);
        setGeoStatusMessage(
          language === 'kk'
            ? 'Орналасқан жеріңізге рұқсат берілмеді. Аудан сүзгісі арқылы іздей аласыз.'
            : 'Доступ к геолокации не предоставлен. Воспользуйтесь фильтром по районам.',
        );
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  };

  const handleExampleSearch = (
    exampleQuery: string,
    category?: CareCategory,
  ) => {
    setSearchQuery(exampleQuery);
    if (category) {
      setSelectedCategory(category);
    }
  };

  const filteredOrganizations = useMemo(() => {
    if (selectedCategory === 'volunteers_only') return [];

    const q = searchQuery.trim().toLowerCase();
    const helpTypeLabelKk =
      selectedHelpType !== 'all'
        ? CARE_HELP_TYPE_MAP[selectedHelpType].label.kk.toLowerCase()
        : '';
    const helpTypeLabelRu =
      selectedHelpType !== 'all'
        ? CARE_HELP_TYPE_MAP[selectedHelpType].label.ru.toLowerCase()
        : '';

    const filtered = activeOrganizations.filter((org) => {
      if (selectedCategory !== 'all' && org.category !== selectedCategory) {
        return false;
      }
      if (selectedDistrict !== 'all' && org.district !== selectedDistrict) {
        return false;
      }
      if (selectedHelpType !== 'all') {
        const servicesText = org.services.join(' ').toLowerCase();
        const matchesKeyword =
          servicesText.includes(helpTypeLabelKk.split(' ')[0]) ||
          servicesText.includes(helpTypeLabelRu.split(' ')[0]) ||
          (selectedHelpType === 'social_support' &&
            (servicesText.includes('әлеуметтік') ||
              servicesText.includes('қолдау')));
        if (!matchesKeyword) return false;
      }

      if (q) {
        const catMeta = CARE_CATEGORY_MAP[org.category];
        const haystack = [
          org.name,
          org.address,
          org.district,
          org.beneficiaries,
          org.services.join(' '),
          catMeta?.label.kk || '',
          catMeta?.label.ru || '',
        ]
          .join(' ')
          .toLowerCase();
        // Match meaningful query tokens (so natural queries like "Маған жақын волонтерлік ұйымдар" work!)
        const tokens = q
          .split(/\s+/)
          .filter(
            (t) =>
              t.length >= 3 &&
              ![
                'маған',
                'жақын',
                'қалай',
                'көрсететін',
                'ұйымдар',
                'мекемелер',
                'рядом',
                'мной',
                'помощи',
              ].includes(t),
          );
        if (tokens.length > 0) {
          return tokens.some((tok) => haystack.includes(tok));
        }
        return haystack.includes(q);
      }

      return true;
    });

    if (sortByNearest && userLocation) {
      return [...filtered].sort(
        (a, b) =>
          calculateDistanceKm(userLocation.lat, userLocation.lng, a.lat, a.lng) -
          calculateDistanceKm(userLocation.lat, userLocation.lng, b.lat, b.lng),
      );
    }

    return filtered;
  }, [
    activeOrganizations,
    selectedCategory,
    selectedDistrict,
    selectedHelpType,
    searchQuery,
    sortByNearest,
    userLocation,
  ]);

  const filteredVolunteers = useMemo(() => {
    if (
      selectedCategory !== 'all' &&
      selectedCategory !== 'volunteer_org' &&
      selectedCategory !== 'volunteers_only'
    ) {
      return [];
    }
    const q = searchQuery.trim().toLowerCase();
    return approvedVolunteers.filter((vol) => {
      if (
        selectedDistrict !== 'all' &&
        vol.cityDistrict !== selectedDistrict
      ) {
        return false;
      }
      if (
        selectedHelpType !== 'all' &&
        !vol.helpTypes.includes(selectedHelpType)
      ) {
        return false;
      }
      if (q) {
        const haystack = `${vol.displayName} ${vol.cityDistrict} ${vol.availability} волонтер ерікті`.toLowerCase();
        return haystack.includes(q) || q.includes('волонтер');
      }
      return true;
    });
  }, [
    approvedVolunteers,
    selectedCategory,
    selectedDistrict,
    selectedHelpType,
    searchQuery,
  ]);

  const handleSelectOrg = (org: CareOrganization) => {
    setSelectedVolunteer(null);
    setSelectedOrg(org);
    setLogoLoadError(false);
    setMapCenter([org.lat, org.lng]);
    setMapZoom(14);
  };

  const handleSelectVolunteer = (vol: ApprovedVolunteer) => {
    setSelectedOrg(null);
    setSelectedVolunteer(vol);
    setMapCenter([vol.lat, vol.lng]);
    setMapZoom(13);
  };

  const unknownText =
    language === 'kk' ? 'Ақпарат нақтылануда' : 'Информация уточняется';

  return (
    <FirestoreErrorBoundary language={language}>
      <div className="space-y-8">
        {/* Top Hero Card */}
        <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="relative w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-blue-200 flex items-center justify-center shrink-0">
                <MapPin className="w-8 h-8 text-[#0F294A]" />
                <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center border-2 border-white">
                  <Heart className="w-3.5 h-3.5 fill-current" />
                </span>
              </div>
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
                  {language === 'kk' ? 'ҚАМҚОРЛЫҚ КАРТАСЫ' : 'КАРТА ЗАБОТЫ'}
                </h1>
                <p className="text-base sm:text-lg text-slate-700 max-w-2xl">
                  {language === 'kk'
                    ? 'Қарт адамдарға көмек көрсететін ұйымдар мен еріктілерді картадан табыңыз'
                    : 'Найдите на карте организации и волонтёров, помогающих пожилым людям'}
                </p>
              </div>
            </div>

            {/* Primary Action Buttons: Help Request & Volunteer Signup + Admin */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setHelpModalTargetOrg(null);
                  setHelpModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[52px]"
              >
                <HelpingHand className="w-5 h-5 shrink-0" />
                <span>
                  {language === 'kk' ? 'Маған көмек керек' : 'Мне нужна помощь'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setVolunteerModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base cursor-pointer min-h-[52px]"
              >
                <HeartHandshake className="w-5 h-5 shrink-0" />
                <span>
                  {language === 'kk'
                    ? 'Мен волонтер болғым келеді'
                    : 'Я хочу стать волонтёром'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAdminPanelOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-blue-100 text-[#0F294A] border border-blue-200 font-bold text-sm cursor-pointer min-h-[52px]"
              >
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>
                  {language === 'kk' ? 'Әкімші панелі' : 'Админ-панель'}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Optional Admin Panel */}
        {adminPanelOpen && (
          <CareMapAdminPanel
            language={language}
            user={user}
            authReady={authReady}
            organizations={activeOrganizations}
            pickedCoords={pickedCoords}
            pickMode={pickMode}
            onTogglePickMode={setPickMode}
            onClosePanel={() => {
              setAdminPanelOpen(false);
              setPickMode(false);
              void loadPublicCareDirectory();
            }}
          />
        )}

        {/* Search & Filters Card */}
        <section className="bg-[#EFF6FF] border border-blue-200 rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="care-map-search" className="sr-only">
                {language === 'kk' ? 'Ұйымдарды іздеу' : 'Поиск организаций'}
              </label>
              <input
                id="care-map-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'kk'
                    ? 'Мысалы: Қарттарға көмек көрсететін орталық, қайырымдылық қоры...'
                    : 'Например: центр помощи пожилым, благотворительный фонд...'
                }
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-blue-300 text-[#0F294A] placeholder:text-slate-500 text-base min-h-[52px]"
              />
            </div>

            <button
              type="button"
              onClick={handleRequestNearest}
              disabled={geoLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[52px] whitespace-nowrap shrink-0"
            >
              <LocateFixed className="w-5 h-5 shrink-0" />
              <span>
                {geoLoading
                  ? language === 'kk'
                    ? 'Анықталуда...'
                    : 'Определение...'
                  : language === 'kk'
                    ? 'Маған ең жақын ұйымдар'
                    : 'Ближайшие ко мне организации'}
              </span>
            </button>
          </div>

          {geoStatusMessage && (
            <p className="text-sm font-semibold text-[#0F294A] bg-white border border-blue-200 rounded-xl px-4 py-2.5">
              {geoStatusMessage}
            </p>
          )}

          {/* Search Example Chips */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
              {language === 'kk' ? 'Іздеу үлгілері:' : 'Примеры поиска:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {CARE_SEARCH_EXAMPLES.map((ex) => (
                <button
                  key={ex.query.kk}
                  type="button"
                  onClick={() =>
                    handleExampleSearch(ex.query[language], ex.category)
                  }
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-[#0F294A] text-sm font-semibold cursor-pointer min-h-[40px]"
                >
                  {ex.query[language]}
                </button>
              ))}
              {(searchQuery ||
                selectedCategory !== 'all' ||
                selectedHelpType !== 'all' ||
                selectedDistrict !== 'Қызылорда қаласы') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedHelpType('all');
                    handleDistrictChange('Қызылорда қаласы');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer min-h-[40px]"
                >
                  {language === 'kk' ? 'Сүзгіні тазалау' : 'Сбросить фильтры'}
                </button>
              )}
            </div>
          </div>

          {/* 3 Filter Dropdowns: Type, District, Aid Type */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="filter-category"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F294A]"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>
                  {language === 'kk' ? 'Ұйым түрі' : 'Тип организации'}
                </span>
              </label>
              <select
                id="filter-category"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(
                    e.target.value as 'all' | CareCategory | 'volunteers_only',
                  )
                }
                className="w-full px-4 py-3 rounded-xl bg-white border border-blue-200 text-[#0F294A] text-sm font-semibold min-h-[46px]"
              >
                <option value="all">
                  {language === 'kk' ? 'Барлық санаттар' : 'Все категории'}
                </option>
                {CARE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.emoji} {cat.label[language]}
                  </option>
                ))}
                <option value="volunteers_only">
                  💚{' '}
                  {language === 'kk'
                    ? 'Тексерілген волонтерлер'
                    : 'Проверенные волонтёры'}
                </option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="filter-district"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F294A]"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {language === 'kk' ? 'Орналасқан ауданы' : 'Район / город'}
                </span>
              </label>
              <select
                id="filter-district"
                value={selectedDistrict}
                onChange={(e) =>
                  handleDistrictChange(
                    e.target.value as 'all' | KyzylordaDistrict,
                  )
                }
                className="w-full px-4 py-3 rounded-xl bg-white border border-blue-200 text-[#0F294A] text-sm font-semibold min-h-[46px]"
              >
                <option value="all">
                  {language === 'kk'
                    ? 'Бүкіл Қызылорда облысы'
                    : 'Вся Кызылординская область'}
                </option>
                {KYZYLORDA_DISTRICTS.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.label[language]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="filter-help"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F294A]"
              >
                <HelpingHand className="w-3.5 h-3.5" />
                <span>
                  {language === 'kk'
                    ? 'Көрсетілетін көмек түрі'
                    : 'Вид оказываемой помощи'}
                </span>
              </label>
              <select
                id="filter-help"
                value={selectedHelpType}
                onChange={(e) =>
                  setSelectedHelpType(e.target.value as 'all' | CareHelpType)
                }
                className="w-full px-4 py-3 rounded-xl bg-white border border-blue-200 text-[#0F294A] text-sm font-semibold min-h-[46px]"
              >
                <option value="all">
                  {language === 'kk' ? 'Барлық көмек түрлері' : 'Все виды помощи'}
                </option>
                {CARE_HELP_TYPES.map((ht) => (
                  <option key={ht.id} value={ht.id}>
                    {ht.label[language]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Map + Selected Organization Info Card + Directory List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left/Top Column: Interactive Leaflet Map + Category Legend */}
          <div className="lg:col-span-7 space-y-4">
            <LeafletCareMap
              language={language}
              center={mapCenter}
              zoom={mapZoom}
              organizations={filteredOrganizations}
              volunteers={filteredVolunteers}
              selectedId={
                selectedOrg?.id ?? selectedVolunteer?.id ?? null
              }
              selectedKind={
                selectedOrg ? 'org' : selectedVolunteer ? 'volunteer' : null
              }
              userLocation={userLocation}
              pickMode={pickMode}
              onSelectOrganization={handleSelectOrg}
              onSelectVolunteer={handleSelectVolunteer}
              onPickCoordinates={(lat, lng) => setPickedCoords({ lat, lng })}
            />

            {/* Category Legend */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                {language === 'kk'
                  ? 'Карта белгілерінің мағынасы:'
                  : 'Обозначения на карте:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {CARE_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategory(active ? 'all' : cat.id)
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0F294A] text-white border-[#0F294A]'
                          : 'bg-white text-[#0F294A] border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span>{cat.emoji}</span>
                      <span>{cat.label[language]}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === 'volunteers_only'
                        ? 'all'
                        : 'volunteers_only',
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    selectedCategory === 'volunteers_only'
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-emerald-50 text-[#15803D] border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <span>💚</span>
                  <span>
                    {language === 'kk'
                      ? 'Тексерілген волонтерлер'
                      : 'Проверенные волонтёры'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Selected Detail Card OR Directory Results List */}
          <div className="lg:col-span-5 space-y-5">
            {selectedOrg && (
              <div className="bg-white border-2 border-[#0F294A] rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-start gap-4">
                  {isSafeHttpUrl(selectedOrg.logoUrl) && !logoLoadError ? (
                    <img
                      src={selectedOrg.logoUrl}
                      alt={selectedOrg.name}
                      onError={() => setLogoLoadError(true)}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl border shrink-0"
                      style={{
                        backgroundColor:
                          CARE_CATEGORY_MAP[selectedOrg.category]?.bgTint ||
                          '#EFF6FF',
                        borderColor:
                          CARE_CATEGORY_MAP[selectedOrg.category]?.borderTint ||
                          '#BFDBFE',
                      }}
                    >
                      {CARE_CATEGORY_MAP[selectedOrg.category]?.emoji || '🏛️'}
                    </div>
                  )}

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#EFF6FF] text-[#0F294A] border border-blue-200">
                        {CARE_CATEGORY_MAP[selectedOrg.category]?.label[language]}
                      </span>
                      {selectedOrg.isSample && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">
                          {language === 'kk' ? 'Үлгі дерек' : 'Пример данных'}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0F294A] leading-snug">
                      {selectedOrg.name}
                    </h2>
                  </div>
                </div>

                <div className="space-y-3 text-sm sm:text-base text-slate-700 border-t border-slate-200 pt-4">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#0F294A]">
                        {language === 'kk' ? 'Мекенжайы:' : 'Адрес:'}
                      </strong>{' '}
                      {selectedOrg.address || unknownText}
                    </span>
                  </p>

                  <p className="flex items-start gap-2.5">
                    <Phone className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#0F294A]">
                        {language === 'kk' ? 'Байланыс телефоны:' : 'Телефон:'}
                      </strong>{' '}
                      {selectedOrg.phone ? selectedOrg.phone : unknownText}
                    </span>
                  </p>

                  <p className="flex items-start gap-2.5">
                    <Clock className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#0F294A]">
                        {language === 'kk' ? 'Жұмыс уақыты:' : 'Режим работы:'}
                      </strong>{' '}
                      {selectedOrg.workingHours
                        ? selectedOrg.workingHours
                        : unknownText}
                    </span>
                  </p>

                  <div className="flex items-start gap-2.5">
                    <HelpingHand className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#0F294A]">
                        {language === 'kk'
                          ? 'Қандай әлеуметтік көмек көрсетеді:'
                          : 'Какую помощь оказывает:'}
                      </strong>{' '}
                      {selectedOrg.services.length > 0 ? (
                        <ul className="list-disc list-inside mt-1 space-y-0.5">
                          {selectedOrg.services.map((srv) => (
                            <li key={srv}>{srv}</li>
                          ))}
                        </ul>
                      ) : (
                        <span>{unknownText}</span>
                      )}
                    </div>
                  </div>

                  <p className="flex items-start gap-2.5">
                    <Users className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#0F294A]">
                        {language === 'kk'
                          ? 'Кімдерге көмек береді:'
                          : 'Кому помогает:'}
                      </strong>{' '}
                      {selectedOrg.beneficiaries
                        ? selectedOrg.beneficiaries
                        : unknownText}
                    </span>
                  </p>

                  <p className="flex items-start gap-2.5">
                    <Globe className="w-5 h-5 text-[#0F294A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#0F294A]">
                        {language === 'kk'
                          ? 'Ресми сайты / әлеуметтік желісі:'
                          : 'Официальный сайт / соцсеть:'}
                      </strong>{' '}
                      {isSafeHttpUrl(selectedOrg.websiteUrl) ? (
                        <a
                          href={selectedOrg.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#15803D] font-semibold underline break-all"
                        >
                          <span>{selectedOrg.websiteUrl}</span>
                          <ExternalLink className="w-4 h-4 shrink-0" />
                        </a>
                      ) : (
                        <span>{unknownText}</span>
                      )}
                    </span>
                  </p>
                </div>

                {/* Card Actions: Call, Route, Direct Help Request */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {selectedOrg.phone ? (
                    <a
                      href={`tel:${selectedOrg.phone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base min-h-[48px]"
                    >
                      <Phone className="w-5 h-5" />
                      <span>
                        {language === 'kk' ? 'Қоңырау шалу' : 'Позвонить'}
                      </span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 text-slate-500 border border-slate-200 font-semibold text-sm min-h-[48px] cursor-not-allowed"
                    >
                      <Phone className="w-4 h-4" />
                      <span>
                        {language === 'kk'
                          ? 'Нөмір нақтылануда'
                          : 'Номер уточняется'}
                      </span>
                    </button>
                  )}

                  <a
                    href={`https://www.openstreetmap.org/directions?to=${selectedOrg.lat}%2C${selectedOrg.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base min-h-[48px]"
                  >
                    <Navigation className="w-5 h-5" />
                    <span>
                      {language === 'kk'
                        ? 'Маршрут құру'
                        : 'Построить маршрут'}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setHelpModalTargetOrg(selectedOrg);
                      setHelpModalOpen(true);
                    }}
                    className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 text-[#0F294A] border border-blue-200 font-bold text-base cursor-pointer min-h-[48px]"
                  >
                    <HelpingHand className="w-5 h-5" />
                    <span>
                      {language === 'kk'
                        ? 'Осы ұйымға көмек өтінішін жіберу'
                        : 'Отправить заявку в эту организацию'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {selectedVolunteer && (
              <div className="bg-white border-2 border-[#15803D] rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-2xl">
                    💚
                  </div>
                  <div>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-emerald-50 text-[#15803D] border border-emerald-200">
                      {language === 'kk'
                        ? 'Әкімші тексерген волонтер'
                        : 'Проверенный волонтёр'}
                    </span>
                    <h2 className="font-display text-xl font-bold text-[#0F294A] mt-1">
                      {selectedVolunteer.displayName}
                    </h2>
                  </div>
                </div>
                <div className="space-y-2 text-sm sm:text-base text-slate-700 border-t border-slate-200 pt-3">
                  <p>
                    <strong className="text-[#0F294A]">
                      {language === 'kk' ? 'Аймағы:' : 'Район:'}
                    </strong>{' '}
                    {selectedVolunteer.cityDistrict}
                  </p>
                  <p>
                    <strong className="text-[#0F294A]">
                      {language === 'kk' ? 'Қолжетімді уақыты:' : 'Время:'}
                    </strong>{' '}
                    {selectedVolunteer.availability}
                  </p>
                  <p>
                    <strong className="text-[#0F294A]">
                      {language === 'kk' ? 'Көмек бағыттары:' : 'Виды помощи:'}
                    </strong>{' '}
                    {selectedVolunteer.helpTypes
                      .map(
                        (ht) => CARE_HELP_TYPE_MAP[ht]?.label[language] || ht,
                      )
                      .join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHelpModalTargetOrg(null);
                    setHelpModalOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[48px]"
                >
                  <HelpingHand className="w-5 h-5" />
                  <span>
                    {language === 'kk'
                      ? 'Волонтер көмегіне өтініш беру'
                      : 'Запросить помощь волонтёра'}
                  </span>
                </button>
              </div>
            )}

            {/* Organization & Verified Volunteers List */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#0F294A] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#0F294A]" />
                  <span>
                    {language === 'kk'
                      ? `Табылған ұйымдар (${filteredOrganizations.length + filteredVolunteers.length})`
                      : `Найденные организации (${filteredOrganizations.length + filteredVolunteers.length})`}
                  </span>
                </h3>
                {loadingData && (
                  <span className="text-xs font-semibold text-slate-500">
                    {language === 'kk' ? 'Жүктелуде...' : 'Загрузка...'}
                  </span>
                )}
              </div>

              {filteredOrganizations.length === 0 &&
              filteredVolunteers.length === 0 ? (
                <div className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-5 text-center space-y-2">
                  <p className="font-semibold text-[#0F294A]">
                    {language === 'kk'
                      ? 'Таңдалған сүзгілер бойынша ұйым табылмады.'
                      : 'По выбранным фильтрам организации не найдены.'}
                  </p>
                  <p className="text-sm text-slate-600">
                    {language === 'kk'
                      ? 'Басқа ауданды немесе «Бүкіл Қызылорда облысы» сүзгісін таңдап көріңіз.'
                      : 'Попробуйте выбрать другой район или «Вся Кызылординская область».'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {filteredOrganizations.map((org) => {
                    const meta =
                      CARE_CATEGORY_MAP[org.category] ||
                      CARE_CATEGORY_MAP.public_assoc;
                    const isSelected = selectedOrg?.id === org.id;
                    const distKm =
                      userLocation && sortByNearest
                        ? calculateDistanceKm(
                            userLocation.lat,
                            userLocation.lng,
                            org.lat,
                            org.lng,
                          )
                        : null;

                    return (
                      <button
                        key={org.id}
                        type="button"
                        onClick={() => handleSelectOrg(org)}
                        className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer space-y-2 ${
                          isSelected
                            ? 'bg-[#EFF6FF] border-[#0F294A]'
                            : 'bg-[#FAF9F6] border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{meta.emoji}</span>
                            <span className="text-xs font-bold text-[#0F294A]">
                              {meta.label[language]}
                            </span>
                          </div>
                          {distKm !== null ? (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-emerald-50 text-[#15803D] border border-emerald-200 whitespace-nowrap">
                              {distKm.toFixed(1)} км
                            </span>
                          ) : (
                            org.isSample && (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 whitespace-nowrap">
                                {language === 'kk' ? 'Үлгі дерек' : 'Пример'}
                              </span>
                            )
                          )}
                        </div>
                        <p className="font-display font-bold text-base text-[#0F294A] leading-snug">
                          {org.name}
                        </p>
                        <p className="text-xs text-slate-600">
                          {org.district} · {org.address}
                        </p>
                      </button>
                    );
                  })}

                  {filteredVolunteers.map((vol) => {
                    const isSelected = selectedVolunteer?.id === vol.id;
                    return (
                      <button
                        key={vol.id}
                        type="button"
                        onClick={() => handleSelectVolunteer(vol)}
                        className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer space-y-1.5 ${
                          isSelected
                            ? 'bg-emerald-50 border-[#15803D]'
                            : 'bg-[#FAF9F6] border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#15803D]">
                            💚{' '}
                            {language === 'kk'
                              ? 'Тексерілген волонтер'
                              : 'Проверенный волонтёр'}
                          </span>
                          <span className="text-xs text-slate-600">
                            {vol.cityDistrict}
                          </span>
                        </div>
                        <p className="font-display font-bold text-base text-[#0F294A]">
                          {vol.displayName}
                        </p>
                        <p className="text-xs text-slate-600">
                          {vol.availability}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modals */}
        <HelpRequestModal
          language={language}
          isOpen={helpModalOpen}
          organizations={activeOrganizations}
          preselectedOrganization={helpModalTargetOrg}
          onClose={() => setHelpModalOpen(false)}
        />

        <VolunteerSignupModal
          language={language}
          isOpen={volunteerModalOpen}
          onClose={() => setVolunteerModalOpen(false)}
        />
      </div>
    </FirestoreErrorBoundary>
  );
};

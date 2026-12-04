import {
  BilingualText,
  CareCategory,
  CareHelpType,
  CareOrganization,
  KyzylordaDistrict,
} from '../types';

export const CARE_MAP_CONSTRAINTS = {
  orgNameMax: 140,
  addressMax: 220,
  phoneMax: 60,
  workingHoursMax: 120,
  servicesMaxItems: 10,
  serviceItemMax: 100,
  beneficiariesMax: 200,
  websiteUrlMax: 250,
  logoUrlMax: 300,
  fullNameMax: 100,
  requestPhoneMax: 40,
  locationMax: 220,
  commentMax: 500,
  targetOrgNameMax: 160,
  cityDistrictMax: 80,
  availabilityMax: 140,
  helpTypesMaxItems: 6,
} as const;

export interface CareCategoryMeta {
  id: CareCategory;
  emoji: string;
  color: string;
  bgTint: string;
  borderTint: string;
  label: BilingualText;
}

export const CARE_CATEGORIES: CareCategoryMeta[] = [
  {
    id: 'charity',
    emoji: '❤️',
    color: '#E11D48',
    bgTint: '#FFF1F2',
    borderTint: '#FECDD3',
    label: {
      kk: 'Қайырымдылық қорлары',
      ru: 'Благотворительные фонды',
    },
  },
  {
    id: 'volunteer_org',
    emoji: '🤝',
    color: '#15803D',
    bgTint: '#F0FDF4',
    borderTint: '#BBF7D0',
    label: {
      kk: 'Волонтерлік ұйымдар',
      ru: 'Волонтёрские организации',
    },
  },
  {
    id: 'social_center',
    emoji: '🏛️',
    color: '#1D4ED8',
    bgTint: '#EFF6FF',
    borderTint: '#BFDBFE',
    label: {
      kk: 'Әлеуметтік қызмет көрсету орталықтары',
      ru: 'Центры социальных услуг',
    },
  },
  {
    id: 'elderly_org',
    emoji: '👵',
    color: '#7C3AED',
    bgTint: '#F5F3FF',
    borderTint: '#DDD6FE',
    label: {
      kk: 'Қарттар мен зейнеткерлер ұйымдары',
      ru: 'Организации пожилых и пенсионеров',
    },
  },
  {
    id: 'med_social',
    emoji: '🏥',
    color: '#0891B2',
    bgTint: '#ECFEFF',
    borderTint: '#A5F3FC',
    label: {
      kk: 'Медициналық-әлеуметтік мекемелер',
      ru: 'Медико-социальные учреждения',
    },
  },
  {
    id: 'aid_point',
    emoji: '🛒',
    color: '#D97706',
    bgTint: '#FFFBEB',
    borderTint: '#FDE68A',
    label: {
      kk: 'Әлеуметтік көмек көрсету пункттері',
      ru: 'Пункты социальной помощи',
    },
  },
  {
    id: 'public_assoc',
    emoji: '👥',
    color: '#0F294A',
    bgTint: '#F1F5F9',
    borderTint: '#CBD5E1',
    label: {
      kk: 'Қоғамдық бірлестіктер',
      ru: 'Общественные объединения',
    },
  },
];

export const CARE_CATEGORY_MAP: Record<CareCategory, CareCategoryMeta> =
  Object.fromEntries(CARE_CATEGORIES.map((c) => [c.id, c])) as Record<
    CareCategory,
    CareCategoryMeta
  >;

export interface DistrictPreset {
  id: KyzylordaDistrict;
  label: BilingualText;
  lat: number;
  lng: number;
  zoom: number;
}

export const KYZYLORDA_DISTRICTS: DistrictPreset[] = [
  {
    id: 'Қызылорда қаласы',
    label: { kk: 'Қызылорда қаласы', ru: 'г. Кызылорда' },
    lat: 44.8488,
    lng: 65.4823,
    zoom: 12,
  },
  {
    id: 'Арал ауданы',
    label: { kk: 'Арал ауданы', ru: 'Аральский район' },
    lat: 46.7947,
    lng: 61.6644,
    zoom: 11,
  },
  {
    id: 'Қазалы ауданы',
    label: { kk: 'Қазалы ауданы', ru: 'Казалинский район' },
    lat: 45.7644,
    lng: 62.1047,
    zoom: 11,
  },
  {
    id: 'Қармақшы ауданы',
    label: { kk: 'Қармақшы ауданы', ru: 'Кармакшинский район' },
    lat: 45.4847,
    lng: 64.0844,
    zoom: 11,
  },
  {
    id: 'Жалағаш ауданы',
    label: { kk: 'Жалағаш ауданы', ru: 'Жалагашский район' },
    lat: 45.0833,
    lng: 64.6667,
    zoom: 11,
  },
  {
    id: 'Сырдария ауданы',
    label: { kk: 'Сырдария ауданы', ru: 'Сырдарьинский район' },
    lat: 44.9167,
    lng: 65.1667,
    zoom: 11,
  },
  {
    id: 'Шиелі ауданы',
    label: { kk: 'Шиелі ауданы', ru: 'Шиелийский район' },
    lat: 44.1689,
    lng: 66.7389,
    zoom: 11,
  },
  {
    id: 'Жаңақорған ауданы',
    label: { kk: 'Жаңақорған ауданы', ru: 'Жанакорганский район' },
    lat: 43.9089,
    lng: 67.2481,
    zoom: 11,
  },
  {
    id: 'Байқоңыр',
    label: { kk: 'Байқоңыр қаласы', ru: 'г. Байконур' },
    lat: 45.6232,
    lng: 63.314,
    zoom: 12,
  },
];

export interface CareHelpTypeMeta {
  id: CareHelpType;
  label: BilingualText;
}

export const CARE_HELP_TYPES: CareHelpTypeMeta[] = [
  {
    id: 'food',
    label: { kk: 'Азық-түлік жеткізу', ru: 'Доставка продуктов' },
  },
  {
    id: 'medicine',
    label: { kk: 'Дәрі-дәрмек әкелу', ru: 'Доставка лекарств' },
  },
  {
    id: 'housework',
    label: { kk: 'Үй шаруасына көмектесу', ru: 'Помощь по дому' },
  },
  {
    id: 'social_support',
    label: {
      kk: 'Әңгімелесу және әлеуметтік қолдау',
      ru: 'Общение и социальная поддержка',
    },
  },
  {
    id: 'medical_escort',
    label: {
      kk: 'Медициналық мекемеге баруға көмектесу',
      ru: 'Сопровождение в медучреждение',
    },
  },
  {
    id: 'other',
    label: { kk: 'Басқа көмек', ru: 'Другая помощь' },
  },
];

export const CARE_HELP_TYPE_MAP: Record<CareHelpType, CareHelpTypeMeta> =
  Object.fromEntries(CARE_HELP_TYPES.map((h) => [h.id, h])) as Record<
    CareHelpType,
    CareHelpTypeMeta
  >;

export const CARE_SEARCH_EXAMPLES: Array<{
  query: BilingualText;
  category?: CareCategory;
}> = [
  {
    query: {
      kk: 'Маған жақын волонтерлік ұйымдар',
      ru: 'Волонтёрские организации рядом со мной',
    },
    category: 'volunteer_org',
  },
  {
    query: {
      kk: 'Қарттарға көмек көрсететін орталық',
      ru: 'Центр помощи пожилым людям',
    },
    category: 'social_center',
  },
  {
    query: {
      kk: 'Қайырымдылық қорлары',
      ru: 'Благотворительные фонды',
    },
    category: 'charity',
  },
  {
    query: {
      kk: 'Үйге әлеуметтік көмек көрсететін мекемелер',
      ru: 'Учреждения социальной помощи на дому',
    },
    category: 'med_social',
  },
];

/**
 * Initial demonstration records strictly labeled as «Үлгі дерек» (isSample: true).
 * Unverified contact details are intentionally left empty so the UI displays «Ақпарат нақтылануда»
 * rather than fabricating phone numbers or websites. Admins can edit/replace or add verified organizations.
 */
export const SAMPLE_CARE_ORGANIZATIONS: CareOrganization[] = [
  {
    id: 'sample_kyzylorda_social_center',
    name: 'Қызылорда қалалық әлеуметтік қызмет көрсету орталығы (Үлгі дерек)',
    category: 'social_center',
    district: 'Қызылорда қаласы',
    address: 'Қызылорда қаласы, орталық аумақ (нақты мекенжай нақтылануда)',
    lat: 44.8488,
    lng: 65.4823,
    phone: '',
    workingHours: 'Дүйсенбі – Жұма, 09:00 – 18:00',
    services: [
      'Үйге барып әлеуметтік қызмет көрсету',
      'Құжат рәсімдеуге кеңес беру',
      'Әлеуметтік қолдау',
    ],
    beneficiaries: 'Жалғызбасты қарттар, зейнеткерлер және мүмкіндігі шектеулі азаматтар',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_kyzylorda_volunteers',
    name: 'Сыр волонтерлері көмек тобы (Үлгі дерек)',
    category: 'volunteer_org',
    district: 'Қызылорда қаласы',
    address: 'Қызылорда қаласы, Сол жағалау (нақты мекенжай нақтылануда)',
    lat: 44.8285,
    lng: 65.469,
    phone: '',
    workingHours: 'Күн сайын, 09:00 – 19:00',
    services: [
      'Азық-түлік жеткізу',
      'Дәрі-дәрмек әкелу',
      'Үй шаруасына көмектесу',
    ],
    beneficiaries: 'Қарт адамдар мен көмекке мұқтаж отбасылар',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_kyzylorda_charity',
    name: 'Қамқор жүрек қайырымдылық қоры (Үлгі дерек)',
    category: 'charity',
    district: 'Қызылорда қаласы',
    address: 'Қызылорда қаласы, Шұғыла шағын ауданы (нақты мекенжай нақтылануда)',
    lat: 44.8594,
    lng: 65.509,
    phone: '',
    workingHours: 'Дүйсенбі – Сенбі, 10:00 – 18:00',
    services: [
      'Азық-түлік себеттері',
      'Әлеуметтік қолдау',
      'Қайырымдылық жәрдемі',
    ],
    beneficiaries: 'Зейнеткерлер, жалғызбасты қариялар, аз қамтылған отбасылар',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_kyzylorda_elderly_council',
    name: 'Қызылорда қарттар мен ардагерлер орталығы (Үлгі дерек)',
    category: 'elderly_org',
    district: 'Қызылорда қаласы',
    address: 'Қызылорда қаласы, Желтоқсан көшесі ауданы (нақты мекенжай нақтылануда)',
    lat: 44.8442,
    lng: 65.4955,
    phone: '',
    workingHours: 'Дүйсенбі – Жұма, 09:00 – 17:30',
    services: [
      'Әңгімелесу және әлеуметтік қолдау',
      'Мәдени-демалыс іс-шаралары',
      'Құқықтық бағыттау',
    ],
    beneficiaries: 'Зейнеткерлер мен еңбек ардагерлері',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_kyzylorda_med_social',
    name: 'Қызылорда медициналық-әлеуметтік қолдау бөлімшесі (Үлгі дерек)',
    category: 'med_social',
    district: 'Қызылорда қаласы',
    address: 'Қызылорда қаласы, Абай даңғылы ауданы (нақты мекенжай нақтылануда)',
    lat: 44.838,
    lng: 65.515,
    phone: '',
    workingHours: 'Дүйсенбі – Жұма, 08:30 – 17:30',
    services: [
      'Үйде медициналық-әлеуметтік күтім',
      'Медициналық мекемеге баруға көмектесу',
      'Дәрі-дәрмек әкелу',
    ],
    beneficiaries: 'Тұрақты күтімді қажет ететін қарт адамдар',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_kyzylorda_aid_point',
    name: 'Әлеуметтік қолдау және азық-түлік пункті (Үлгі дерек)',
    category: 'aid_point',
    district: 'Қызылорда қаласы',
    address: 'Қызылорда қаласы, Титов шағын ауданы (нақты мекенжай нақтылануда)',
    lat: 44.8655,
    lng: 65.4685,
    phone: '',
    workingHours: 'Дүйсенбі – Жұма, 09:00 – 17:00',
    services: [
      'Азық-түлік жеткізу',
      'Күнделікті қажетті тауарлармен көмек',
    ],
    beneficiaries: 'Мұқтаж зейнеткерлер мен қарт азаматтар',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_syrdariya_public_assoc',
    name: 'Сырдария аудандық қамқорлық қоғамдық бірлестігі (Үлгі дерек)',
    category: 'public_assoc',
    district: 'Сырдария ауданы',
    address: 'Тереңөзек кенті, орталық аумақ (нақты мекенжай нақтылануда)',
    lat: 45.0506,
    lng: 64.9803,
    phone: '',
    workingHours: 'Дүйсенбі – Жұма, 09:00 – 18:00',
    services: [
      'Әңгімелесу және әлеуметтік қолдау',
      'Үй шаруасына көмектесу',
    ],
    beneficiaries: 'Сырдария ауданының қарт тұрғындары',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_shieli_social_center',
    name: 'Шиелі аудандық қарттарды қолдау орталығы (Үлгі дерек)',
    category: 'social_center',
    district: 'Шиелі ауданы',
    address: 'Шиелі кенті, орталық бөлік (нақты мекенжай нақтылануда)',
    lat: 44.1689,
    lng: 66.7389,
    phone: '',
    workingHours: 'Дүйсенбі – Жұма, 09:00 – 18:00',
    services: [
      'Үйге барып әлеуметтік қызмет көрсету',
      'Азық-түлік жеткізу',
    ],
    beneficiaries: 'Шиелі ауданының зейнеткерлері',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_aral_volunteer',
    name: 'Арал еріктілер тобы (Үлгі дерек)',
    category: 'volunteer_org',
    district: 'Арал ауданы',
    address: 'Арал қаласы, орталық (нақты мекенжай нақтылануда)',
    lat: 46.7947,
    lng: 61.6644,
    phone: '',
    workingHours: '',
    services: [
      'Дәрі-дәрмек әкелу',
      'Үй шаруасына көмектесу',
    ],
    beneficiaries: 'Арал ауданының жалғызбасты қарттары',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
  {
    id: 'sample_kazaly_charity',
    name: 'Қазалы қайырымдылық бастамасы (Үлгі дерек)',
    category: 'charity',
    district: 'Қазалы ауданы',
    address: 'Әйтеке би кенті (нақты мекенжай нақтылануда)',
    lat: 45.8478,
    lng: 62.1536,
    phone: '',
    workingHours: '',
    services: [
      'Азық-түлік жеткізу',
      'Әлеуметтік қолдау',
    ],
    beneficiaries: 'Қазалы ауданының зейнеткерлері',
    websiteUrl: '',
    logoUrl: '',
    isSample: true,
    persistedInDb: false,
  },
];

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

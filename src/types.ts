export type Language = 'kk' | 'ru';

export type FontScale = 'normal' | 'large' | 'xlarge';

export type LiteracyLevel = 'beginner' | 'basic' | 'confident';

export type PageSection =
  | 'home'
  | 'ai'
  | 'kaspi'
  | 'egov'
  | 'health'
  | 'scam'
  | 'smartphone'
  | 'care-map'
  | 'learning'
  | 'rights';

export interface BilingualText {
  kk: string;
  ru: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  sources?: Array<{ title: string; uri: string }>;
}

export interface PhoneStepMockup {
  screenTitle: BilingualText;
  appHeaderColor: 'emerald' | 'navy' | 'sky' | 'slate';
  highlightTarget: string;
  elements: Array<{
    id: string;
    label: BilingualText;
    sublabel?: BilingualText;
    kind: 'button' | 'card' | 'input' | 'badge' | 'qr' | 'toggle';
    value?: string;
  }>;
}

export interface InteractiveStep {
  title: BilingualText;
  instruction: BilingualText;
  simplerExplanation: BilingualText;
  mockup: PhoneStepMockup;
}

export interface InteractiveLesson {
  id: string;
  module: 'kaspi' | 'smartphone' | 'health';
  title: BilingualText;
  summary: BilingualText;
  durationMinutes: number;
  steps: InteractiveStep[];
}

export interface EgovServiceGuide {
  id: string;
  title: BilingualText;
  whatItIs: BilingualText;
  whoCanUse: BilingualText;
  whereToAccess: BilingualText;
  authRequirement: BilingualText;
  steps: BilingualText[];
  officialUrl: string;
  officialLabel: BilingualText;
}

export interface ScamScenario {
  id: string;
  channel: 'SMS' | 'Қоңырау / Звонок' | 'WhatsApp';
  sender: string;
  message: BilingualText;
  correctChoice: 'scam' | 'safe';
  explanation: BilingualText;
  recommendedAction: BilingualText;
}

export interface QuizQuestion {
  id: string;
  topic: BilingualText;
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
}

export interface LearningProgressState {
  completedLessonIds: string[];
  inProgressLessonIds: string[];
  difficultLessonIds: string[];
  scamQuizScore: number;
  scamAnsweredIds: string[];
  knowledgeTestScore: number | null;
}

export type CareCategory =
  | 'charity'
  | 'volunteer_org'
  | 'social_center'
  | 'elderly_org'
  | 'med_social'
  | 'aid_point'
  | 'public_assoc';

export type KyzylordaDistrict =
  | 'Қызылорда қаласы'
  | 'Арал ауданы'
  | 'Қазалы ауданы'
  | 'Қармақшы ауданы'
  | 'Жалағаш ауданы'
  | 'Сырдария ауданы'
  | 'Шиелі ауданы'
  | 'Жаңақорған ауданы'
  | 'Байқоңыр';

export type CareHelpType =
  | 'food'
  | 'medicine'
  | 'housework'
  | 'social_support'
  | 'medical_escort'
  | 'other';

export interface CareOrganization {
  id: string;
  name: string;
  category: CareCategory;
  district: KyzylordaDistrict;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  workingHours: string;
  services: string[];
  beneficiaries: string;
  websiteUrl: string;
  logoUrl: string;
  isSample: boolean;
  persistedInDb?: boolean;
}

export interface ApprovedVolunteer {
  id: string;
  displayName: string;
  cityDistrict: string;
  lat: number;
  lng: number;
  helpTypes: CareHelpType[];
  availability: string;
  isSample: boolean;
}

export interface HelpRequestRecord {
  id: string;
  fullName: string;
  phone: string;
  location: string;
  helpType: CareHelpType;
  comment: string;
  targetOrganizationId: string;
  targetOrganizationName: string;
  status: 'pending' | 'forwarded' | 'completed' | 'archived';
  createdAtMs?: number;
}

export interface VolunteerApplicationRecord {
  id: string;
  fullName: string;
  phone: string;
  cityDistrict: string;
  helpTypes: CareHelpType[];
  availability: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAtMs?: number;
}

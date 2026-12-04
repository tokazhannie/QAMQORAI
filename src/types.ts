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
  | 'videos'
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

export interface VideoTutorialItem {
  id: string;
  category: 'kaspi' | 'egov' | 'health' | 'smartphone' | 'scam';
  title: BilingualText;
  duration: string;
  description: BilingualText;
  slides: Array<{
    heading: BilingualText;
    body: BilingualText;
    tip: BilingualText;
  }>;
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

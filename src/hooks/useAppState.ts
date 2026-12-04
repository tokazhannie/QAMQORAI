import { useState, useEffect, useCallback } from 'react';
import {
  FontScale,
  Language,
  LearningProgressState,
  LiteracyLevel,
  PageSection,
} from '../types';

const STORAGE_KEYS = {
  language: 'qamqor_language_v1',
  fontScale: 'qamqor_font_scale_v1',
  literacyLevel: 'qamqor_literacy_v1',
  progress: 'qamqor_progress_v1',
};

const DEFAULT_PROGRESS: LearningProgressState = {
  completedLessonIds: [],
  inProgressLessonIds: [],
  difficultLessonIds: [],
  scamQuizScore: 0,
  scamAnsweredIds: [],
  knowledgeTestScore: null,
};

export function useAppState() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.language);
      return saved === 'ru' ? 'ru' : 'kk';
    } catch {
      return 'kk';
    }
  });

  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.fontScale);
      if (saved === 'large' || saved === 'xlarge') return saved;
      return 'normal';
    } catch {
      return 'normal';
    }
  });

  const [literacyLevel, setLiteracyLevel] = useState<LiteracyLevel>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.literacyLevel);
      if (saved === 'beginner' || saved === 'confident') return saved;
      return 'basic';
    } catch {
      return 'basic';
    }
  });

  const [progress, setProgress] = useState<LearningProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.progress);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
      return {
        completedLessonIds: Array.isArray(parsed.completedLessonIds)
          ? parsed.completedLessonIds
          : [],
        inProgressLessonIds: Array.isArray(parsed.inProgressLessonIds)
          ? parsed.inProgressLessonIds
          : [],
        difficultLessonIds: Array.isArray(parsed.difficultLessonIds)
          ? parsed.difficultLessonIds
          : [],
        scamQuizScore:
          typeof parsed.scamQuizScore === 'number' ? parsed.scamQuizScore : 0,
        scamAnsweredIds: Array.isArray(parsed.scamAnsweredIds)
          ? parsed.scamAnsweredIds
          : [],
        knowledgeTestScore:
          typeof parsed.knowledgeTestScore === 'number'
            ? parsed.knowledgeTestScore
            : null,
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  const [activeSection, setActiveSection] = useState<PageSection>('home');
  const [prefilledAiPrompt, setPrefilledAiPrompt] = useState<string>('');

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(STORAGE_KEYS.language, language);
    } catch {
      // ignore storage quota errors
    }
  }, [language]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', fontScale);
    try {
      localStorage.setItem(STORAGE_KEYS.fontScale, fontScale);
    } catch {
      // ignore storage quota errors
    }
  }, [fontScale]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.literacyLevel, literacyLevel);
    } catch {
      // ignore
    }
  }, [literacyLevel]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const navigateTo = useCallback((section: PageSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const askAiAbout = useCallback((question: string) => {
    setPrefilledAiPrompt(question);
    setActiveSection('ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const markLessonStarted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (
        prev.completedLessonIds.includes(lessonId) ||
        prev.inProgressLessonIds.includes(lessonId)
      ) {
        return prev;
      }
      return {
        ...prev,
        inProgressLessonIds: [...prev.inProgressLessonIds, lessonId],
      };
    });
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLessonIds: prev.completedLessonIds.includes(lessonId)
        ? prev.completedLessonIds
        : [...prev.completedLessonIds, lessonId],
      inProgressLessonIds: prev.inProgressLessonIds.filter((id) => id !== lessonId),
      difficultLessonIds: prev.difficultLessonIds.filter((id) => id !== lessonId),
    }));
  }, []);

  const toggleLessonDifficult = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.difficultLessonIds.includes(lessonId);
      return {
        ...prev,
        difficultLessonIds: exists
          ? prev.difficultLessonIds.filter((id) => id !== lessonId)
          : [...prev.difficultLessonIds, lessonId],
      };
    });
  }, []);

  const recordScamAnswer = useCallback((scenarioId: string, isCorrect: boolean) => {
    setProgress((prev) => {
      if (prev.scamAnsweredIds.includes(scenarioId)) {
        return prev;
      }
      return {
        ...prev,
        scamAnsweredIds: [...prev.scamAnsweredIds, scenarioId],
        scamQuizScore: isCorrect ? prev.scamQuizScore + 1 : prev.scamQuizScore,
      };
    });
  }, []);

  const resetScamQuiz = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      scamAnsweredIds: [],
      scamQuizScore: 0,
    }));
  }, []);

  const saveKnowledgeTestScore = useCallback((score: number) => {
    setProgress((prev) => ({
      ...prev,
      knowledgeTestScore: score,
    }));
  }, []);

  return {
    language,
    setLanguage,
    fontScale,
    setFontScale,
    literacyLevel,
    setLiteracyLevel,
    progress,
    activeSection,
    navigateTo,
    prefilledAiPrompt,
    setPrefilledAiPrompt,
    askAiAbout,
    markLessonStarted,
    markLessonCompleted,
    toggleLessonDifficult,
    recordScamAnswer,
    resetScamQuiz,
    saveKnowledgeTestScore,
  };
}

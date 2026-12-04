import { AccessibilityBar } from './components/AccessibilityBar';
import { AiAssistantSection } from './components/AiAssistantSection';
import { EgovLearningSection } from './components/EgovLearningSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HealthSection } from './components/HealthSection';
import { HomeSection } from './components/HomeSection';
import { KaspiLearningSection } from './components/KaspiLearningSection';
import { MyLearningSection } from './components/MyLearningSection';
import { RightsAndBenefitsSection } from './components/RightsAndBenefitsSection';
import { ScamProtectionSection } from './components/ScamProtectionSection';
import { SmartphoneSection } from './components/SmartphoneSection';
import { VideoLibrarySection } from './components/VideoLibrarySection';
import { EGOV_SERVICES, HEALTH_LESSONS } from './data/egovAndScamData';
import { KASPI_LESSONS } from './data/kaspiLessons';
import { SMARTPHONE_LESSONS } from './data/smartphoneLessons';
import { useAppState } from './hooks/useAppState';

export default function App() {
  const {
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
  } = useAppState();

  const totalLessonsCount =
    KASPI_LESSONS.length +
    EGOV_SERVICES.length +
    HEALTH_LESSONS.length +
    SMARTPHONE_LESSONS.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0F294A]">
      <Header
        language={language}
        activeSection={activeSection}
        onNavigate={navigateTo}
      />

      <AccessibilityBar
        language={language}
        onLanguageChange={setLanguage}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        activeSection={activeSection}
        onNavigate={navigateTo}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeSection === 'home' && (
          <HomeSection
            language={language}
            progress={progress}
            totalLessonsCount={totalLessonsCount}
            onNavigate={navigateTo}
            onAskAi={askAiAbout}
          />
        )}

        {activeSection === 'ai' && (
          <AiAssistantSection
            language={language}
            literacyLevel={literacyLevel}
            onLiteracyChange={setLiteracyLevel}
            prefilledPrompt={prefilledAiPrompt}
            onClearPrefilled={() => setPrefilledAiPrompt('')}
            onNavigate={navigateTo}
          />
        )}

        {activeSection === 'kaspi' && (
          <KaspiLearningSection
            language={language}
            progress={progress}
            onLessonStart={markLessonStarted}
            onLessonComplete={markLessonCompleted}
            onToggleDifficult={toggleLessonDifficult}
            onAskAi={askAiAbout}
          />
        )}

        {activeSection === 'egov' && (
          <EgovLearningSection
            language={language}
            progress={progress}
            onLessonComplete={markLessonCompleted}
            onAskAi={askAiAbout}
          />
        )}

        {activeSection === 'health' && (
          <HealthSection
            language={language}
            progress={progress}
            onLessonStart={markLessonStarted}
            onLessonComplete={markLessonCompleted}
            onToggleDifficult={toggleLessonDifficult}
            onAskAi={askAiAbout}
          />
        )}

        {activeSection === 'scam' && (
          <ScamProtectionSection
            language={language}
            progress={progress}
            onRecordAnswer={recordScamAnswer}
            onResetQuiz={resetScamQuiz}
          />
        )}

        {activeSection === 'smartphone' && (
          <SmartphoneSection
            language={language}
            progress={progress}
            onLessonStart={markLessonStarted}
            onLessonComplete={markLessonCompleted}
            onToggleDifficult={toggleLessonDifficult}
            onAskAi={askAiAbout}
          />
        )}

        {activeSection === 'videos' && (
          <VideoLibrarySection language={language} />
        )}

        {activeSection === 'learning' && (
          <MyLearningSection
            language={language}
            progress={progress}
            onNavigate={navigateTo}
            onSaveTestScore={saveKnowledgeTestScore}
          />
        )}

        {activeSection === 'rights' && (
          <RightsAndBenefitsSection language={language} />
        )}
      </main>

      <Footer language={language} onNavigate={navigateTo} />
    </div>
  );
}

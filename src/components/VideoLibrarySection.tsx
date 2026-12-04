import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  PlayCircle,
  Volume2,
  X,
} from 'lucide-react';
import { VIDEO_TUTORIALS } from '../data/mediaAndQuizData';
import { Language, VideoTutorialItem } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

interface VideoLibrarySectionProps {
  language: Language;
}

type VideoCategoryFilter =
  | 'all'
  | 'kaspi'
  | 'egov'
  | 'health'
  | 'smartphone'
  | 'scam';

export const VideoLibrarySection: React.FC<VideoLibrarySectionProps> = ({
  language,
}) => {
  const [filter, setFilter] = useState<VideoCategoryFilter>('all');
  const [activeVideo, setActiveVideo] = useState<VideoTutorialItem | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const categories: Array<{ id: VideoCategoryFilter; kk: string; ru: string }> = [
    { id: 'all', kk: 'Барлығы', ru: 'Все' },
    { id: 'kaspi', kk: 'Kaspi қолдану', ru: 'Kaspi' },
    { id: 'egov', kk: 'eGov қолдану', ru: 'eGov' },
    { id: 'health', kk: 'Дәрігерге жазылу', ru: 'Запись к врачу' },
    { id: 'smartphone', kk: 'Смартфонды пайдалану', ru: 'Смартфон' },
    { id: 'scam', kk: 'Интернет қауіпсіздігі', ru: 'Безопасность' },
  ];

  const visibleVideos =
    filter === 'all'
      ? VIDEO_TUTORIALS
      : VIDEO_TUTORIALS.filter((v) => v.category === filter);

  const openTutorialPlayer = (video: VideoTutorialItem) => {
    stopSpeaking();
    setActiveVideo(video);
    setSlideIdx(0);
  };

  const closePlayer = () => {
    stopSpeaking();
    setActiveVideo(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
          {language === 'kk' ? '«Бейнесабақтар»' : '«Видеоуроки»'}
        </h1>
        <p className="text-slate-700 text-base">
          {language === 'kk'
            ? 'Бейне нұсқасы жоқ тақырыптар үшін әр қадам дауыстап оқылатын көрнекі слайд-сабақтар дайындалды.'
            : 'Наглядные пошаговые слайд-уроки с озвучиванием (видеозаписи находятся в подготовке).'}
        </p>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 pt-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer min-h-[44px] transition-colors ${
                filter === cat.id
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-[#EFF6FF] text-[#0F294A] hover:bg-blue-100 border border-blue-200'
              }`}
            >
              {cat[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Active Interactive Slide-Tutorial Player */}
      {activeVideo && (
        <div className="bg-[#EFF6FF] border-2 border-[#0F294A] rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-blue-200">
            <div>
              <p className="text-xs font-bold text-[#15803D]">
                {language === 'kk'
                  ? 'Бейне орнына көрнекі нұсқаулық · Слайд'
                  : 'Наглядный интерактивный урок · Слайд'}{' '}
                <span className="font-mono tabular-nums">
                  {slideIdx + 1} / {activeVideo.slides.length}
                </span>
              </p>
              <h2 className="font-display text-2xl font-bold text-[#0F294A] mt-1">
                {activeVideo.title[language]}
              </h2>
            </div>

            <button
              type="button"
              onClick={closePlayer}
              aria-label={language === 'kk' ? 'Жабу' : 'Закрыть'}
              className="p-2.5 rounded-xl bg-white border border-slate-300 text-[#0F294A] hover:bg-slate-100 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#0F294A]">
              {activeVideo.slides[slideIdx].heading[language]}
            </h3>
            <p className="text-lg text-[#0F294A] leading-relaxed">
              {activeVideo.slides[slideIdx].body[language]}
            </p>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <p className="text-sm font-bold text-[#15803D]">
                {language === 'kk' ? 'Кеңес: ' : 'Совет: '}
                <span className="font-semibold text-[#0F294A]">
                  {activeVideo.slides[slideIdx].tip[language]}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                speakText(
                  `${activeVideo.slides[slideIdx].heading[language]}. ${activeVideo.slides[slideIdx].body[language]}`,
                  language
                )
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-[#0F294A] font-bold text-base cursor-pointer min-h-[48px]"
            >
              <Volume2 className="w-5 h-5 text-[#15803D]" />
              <span>{language === 'kk' ? 'Дауыстап оқу' : 'Озвучить слайд'}</span>
            </button>

            <div className="flex items-center gap-3">
              {slideIdx > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSlideIdx((prev) => prev - 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-white border border-slate-300 text-[#0F294A] font-bold text-base cursor-pointer min-h-[48px]"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span>{language === 'kk' ? 'Артқа' : 'Назад'}</span>
                </button>
              )}

              {slideIdx < activeVideo.slides.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSlideIdx((prev) => prev + 1);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[48px]"
                >
                  <span>{language === 'kk' ? 'Келесі слайд' : 'Следующий слайд'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closePlayer}
                  className="px-6 py-3 rounded-xl bg-[#0F294A] hover:bg-[#163A66] text-white font-bold text-base cursor-pointer min-h-[48px]"
                >
                  {language === 'kk' ? 'Аяқтау' : 'Завершить'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Video Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleVideos.map((video) => (
          <div
            key={video.id}
            className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between gap-5 shadow-sm"
          >
            <div className="space-y-4">
              {/* Clearly Labeled Video Placeholder Poster */}
              <div className="bg-[#EFF6FF] border border-blue-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-2.5 min-h-[160px]">
                <PlayCircle className="w-12 h-12 text-[#0F294A]" />
                <p className="text-xs font-bold text-[#0F294A]">
                  {language === 'kk'
                    ? 'Бейнесабақ дайындалу үстінде · Көрнекі нұсқаулық қолжетімді'
                    : 'Видео в подготовке · Доступен пошаговый слайд-урок'}
                </p>
                <p className="text-xs font-mono tabular-nums text-slate-600">
                  {video.duration} · {video.slides.length}{' '}
                  {language === 'kk' ? 'бөлім' : 'слайда'}
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-bold text-[#0F294A]">
                  {video.title[language]}
                </h3>
                <p className="text-slate-700 text-base leading-relaxed">
                  {video.description[language]}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openTutorialPlayer(video)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer min-h-[52px]"
            >
              <PlayCircle className="w-5 h-5" />
              <span>
                {language === 'kk' ? 'Сабақты ашу' : 'Открыть урок'}
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

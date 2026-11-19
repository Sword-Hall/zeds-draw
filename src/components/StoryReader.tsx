import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Mic,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Sun,
  Upload,
  Wind,
} from 'lucide-react';
import {
  StoryAudioAttachment,
  StoryRecord,
  StoredVoiceRecord,
} from '../types/story';
import { NarrationSpeed } from '../hooks/useStoryNarration';
import { StoryIllustration } from './StoryIllustration';
import { AudioTrackPlayer } from './AudioTrackPlayer';

export type ReadingMode = 'spread' | 'scroll';

interface StoryReaderProps {
  story: StoryRecord;
  activeChapterIndex: number;
  onChapterChange: (index: number) => void;
  isDark: boolean;
  onToggleDark: () => void;
  isAmbientOn: boolean;
  onToggleAmbient: () => void;
  savedVoices: StoredVoiceRecord[];
  attachment?: StoryAudioAttachment;
  onOpenVoiceStudio: (storyId: string) => void;
  onBackToLibrary: () => void;
  narration: {
    isSupported: boolean;
    isPlaying: boolean;
    isPaused: boolean;
    activeParagraphIndex: number | null;
    rate: NarrationSpeed;
    autoAdvance: boolean;
    voices: SpeechSynthesisVoice[];
    selectedVoiceURI: string;
    setAutoAdvance: (value: boolean) => void;
    setSelectedVoiceURI: (uri: string) => void;
    updateSpeed: (speed: NarrationSpeed) => void;
    playFrom: (chapterIdx: number, paragraphIdx?: number) => void;
    togglePlayPause: () => void;
    stop: () => void;
  };
}

export function StoryReader({
  story,
  activeChapterIndex,
  onChapterChange,
  isDark,
  onToggleDark,
  isAmbientOn,
  onToggleAmbient,
  savedVoices,
  attachment,
  onOpenVoiceStudio,
  onBackToLibrary,
  narration,
}: StoryReaderProps) {
  const [readingMode, setReadingMode] = useState<ReadingMode>('spread');
  const chapters = story.chapters;
  const safeIndex = Math.min(activeChapterIndex, Math.max(0, chapters.length - 1));
  const currentChapter = chapters[safeIndex];

  const chapterVoiceId = currentChapter
    ? attachment?.chapterVoiceIds?.[currentChapter.id]
    : undefined;
  const chapterVoice = savedVoices.find((v) => v.id === chapterVoiceId);
  const fullStoryVoice = savedVoices.find(
    (v) => v.id === attachment?.fullStoryVoiceId
  );
  const activeStudioVoice = chapterVoice ?? fullStoryVoice;

  useEffect(() => {
    if (readingMode !== 'spread') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight' && safeIndex < chapters.length - 1) {
        onChapterChange(safeIndex + 1);
      } else if (e.key === 'ArrowLeft' && safeIndex > 0) {
        onChapterChange(safeIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [chapters.length, onChapterChange, readingMode, safeIndex]);

  if (!currentChapter) return null;

  const progressPercent = ((safeIndex + 1) / chapters.length) * 100;

  return (
    <section
      id="storybook"
      aria-label="Interactive Storybook Reader"
      className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Breadcrumb & Title */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="font-ui mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Stories in Library</span>
          </button>
          <p className="font-ui text-xs font-medium tracking-wide text-[#5C635E] dark:text-[#A7B0B7]">
            {story.authorName}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {chapters.length} {chapters.length === 1 ? 'Chapter' : 'Chapters'}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {story.ageRange}
          </p>
          <h1 className="font-display mt-2 text-3xl font-normal tracking-tight text-balance text-[#1F2421] sm:text-4xl dark:text-[#F2EFE9]">
            {story.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onOpenVoiceStudio(story.id)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9] dark:hover:bg-[#1D2730]"
        >
          <Upload className="h-3.5 w-3.5 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
          <span>
            {activeStudioVoice
              ? 'Change / Upload AI Studio Voice'
              : 'Upload AI Studio Voice'}
          </span>
        </button>
      </div>

      {/* Studio / Uploaded Voice Player OR Upload Prompt */}
      <div id="audio-story" className="mb-6">
        {activeStudioVoice ? (
          <AudioTrackPlayer
            voice={activeStudioVoice}
            scopeLabel={
              chapterVoice
                ? `Chapter 0${currentChapter.chapterNumber}`
                : 'Full Story'
            }
            onEnded={() => {
              if (
                chapterVoice &&
                safeIndex + 1 < chapters.length
              ) {
                onChapterChange(safeIndex + 1);
              }
            }}
          />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2DDD3] bg-[#F4F1EA] p-4 dark:border-[#2A343D] dark:bg-[#182026]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2DDD3] bg-white text-[#1B5E43] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#4CA882]">
                <Mic className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-ui text-sm font-medium text-[#1F2421] dark:text-[#F2EFE9]">
                  Attach Your Custom Voice Recording
                </p>
                <p className="font-ui text-xs text-[#5C635E] dark:text-[#A7B0B7]">
                  Upload an `.mp3` or `.wav` voice file from AI Studio in Voice Studio to replace the default narration.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenVoiceStudio(story.id)}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Voice Studio</span>
              </button>

              {narration.isSupported && (
                <button
                  type="button"
                  onClick={narration.togglePlayPause}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#5C635E] whitespace-nowrap shrink-0 hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7]"
                >
                  {narration.isPlaying && !narration.isPaused ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause Browser Voice</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Browser Voice Preview</span>
                    </>
                  )}
                </button>
              )}

              {narration.isPlaying && (
                <button
                  type="button"
                  onClick={narration.stop}
                  aria-label="Stop browser voice"
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#E2DDD3] bg-white text-[#5C635E] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Storybook Workspace Toolbar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2DDD3] bg-[#F4F1EA] p-3.5 dark:border-[#2A343D] dark:bg-[#182026]">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Reading view mode"
            className="inline-flex items-center rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] p-1 dark:border-[#2A343D] dark:bg-[#11161B]"
          >
            <button
              type="button"
              onClick={() => setReadingMode('spread')}
              className={`inline-flex min-h-[36px] items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                readingMode === 'spread'
                  ? 'bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Page Spread</span>
            </button>
            <button
              type="button"
              onClick={() => setReadingMode('scroll')}
              className={`inline-flex min-h-[36px] items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                readingMode === 'scroll'
                  ? 'bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Story</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            aria-pressed={isDark}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-white dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#D69E4E]" aria-hidden="true" />
                <span>Daylight Paper</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#1B5E43]" aria-hidden="true" />
                <span>Bedtime Dusk</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleAmbient}
            aria-pressed={isAmbientOn}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              isAmbientOn
                ? 'border-[#1B5E43] bg-[#1B5E43]/10 text-[#1B5E43] dark:border-[#4CA882] dark:bg-[#4CA882]/15 dark:text-[#4CA882]'
                : 'border-[#E2DDD3] bg-[#FAF9F6] text-[#1F2421] hover:bg-white dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]'
            }`}
          >
            <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAmbientOn ? 'Breeze On' : 'Evening Breeze'}</span>
          </button>
        </div>

        <p className="font-ui text-xs tabular-nums text-[#5C635E] dark:text-[#A7B0B7]">
          Chapter 0{currentChapter.chapterNumber} of 0{chapters.length}
        </p>
      </div>

      {/* Mode 1: Illustrated Two-Column Page Spread */}
      {readingMode === 'spread' ? (
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-6 sm:p-8 lg:p-10 dark:border-[#2A343D] dark:bg-[#182026]">
          <div className="mb-8">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C635E] dark:text-[#A7B0B7]">
              <span className="font-medium tracking-wide uppercase">
                Chapter 0{currentChapter.chapterNumber} of 0{chapters.length}
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                {currentChapter.timeOfDay}
              </span>
              <span className="tabular-nums">
                Page {currentChapter.chapterNumber} / {chapters.length}
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#2A343D]">
              <div
                className="h-full origin-left bg-[#1B5E43] transition-transform duration-300 ease-out dark:bg-[#4CA882]"
                style={{ transform: `scaleX(${progressPercent / 100})` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-6">
              <StoryIllustration
                src={currentChapter.imageSrc}
                alt={currentChapter.imageAlt}
                caption={currentChapter.caption}
                chapterTitle={currentChapter.title}
                chapterNumber={currentChapter.chapterNumber}
              />

              {chapters.length > 1 && (
                <div
                  className={`mt-6 grid grid-cols-2 gap-2 border-t border-[#E2DDD3] pt-5 dark:border-[#2A343D] ${
                    chapters.length > 5 ? 'sm:grid-cols-4' : 'sm:grid-cols-5'
                  }`}
                  role="tablist"
                  aria-label="Story chapters"
                >
                  {chapters.map((ch, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChapterChange(idx)}
                        className={`flex min-h-[44px] flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors ${
                          isActive
                            ? 'border-[#1B5E43] bg-[#1B5E43]/8 text-[#1F2421] dark:border-[#4CA882] dark:bg-[#4CA882]/15 dark:text-[#F2EFE9]'
                            : 'border-[#E2DDD3] bg-[#FAF9F6] text-[#5C635E] hover:border-[#1B5E43]/40 hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7]'
                        }`}
                      >
                        <span className="font-ui text-[11px] font-semibold tabular-nums">
                          0{ch.chapterNumber}
                        </span>
                        <span className="mt-0.5 w-full truncate text-[11px] font-medium">
                          {ch.title.replace('The ', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <h2 className="font-display text-2xl font-normal tracking-tight text-[#1F2421] sm:text-3xl dark:text-[#F2EFE9]">
                  {currentChapter.chapterNumber}. {currentChapter.title}
                </h2>

                <div className="mt-6 space-y-5">
                  {currentChapter.paragraphs.map((paragraph, pIdx) => {
                    const isSpoken =
                      narration.isPlaying &&
                      narration.activeParagraphIndex === pIdx;
                    const isOpeningParagraph =
                      currentChapter.chapterNumber === 1 && pIdx === 0;

                    return (
                      <p
                        key={paragraph.id}
                        className={`font-prose text-base leading-[1.85] text-[#1F2421] sm:text-[17px] dark:text-[#F2EFE9] ${
                          isSpoken
                            ? 'rounded-lg bg-[#1B5E43]/8 p-3.5 -mx-3.5 dark:bg-[#4CA882]/12'
                            : ''
                        } ${
                          isOpeningParagraph
                            ? 'first-letter:font-display first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#1B5E43] dark:first-letter:text-[#4CA882]'
                            : ''
                        }`}
                      >
                        {paragraph.text}
                      </p>
                    );
                  })}
                </div>

                {currentChapter.glossary && (
                  <aside
                    aria-label="Story word meaning"
                    className="mt-8 rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-4 dark:border-[#2A343D] dark:bg-[#11161B]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-ui text-xs font-semibold tracking-wide text-[#1B5E43] uppercase dark:text-[#4CA882]">
                        {currentChapter.glossary.term}
                      </span>
                      {currentChapter.glossary.arabic && (
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-prose text-base text-[#1F2421] dark:text-[#F2EFE9]"
                        >
                          {currentChapter.glossary.arabic}
                        </span>
                      )}
                    </div>
                    <p className="font-ui mt-1 text-xs italic text-[#5C635E] dark:text-[#A7B0B7]">
                      Pronounced: {currentChapter.glossary.pronunciation}
                    </p>
                    <p className="font-prose mt-2 text-sm leading-relaxed text-[#1F2421] dark:text-[#E5E2DC]">
                      {currentChapter.glossary.meaning}
                    </p>
                  </aside>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#E2DDD3] pt-6 dark:border-[#2A343D]">
                <button
                  type="button"
                  onClick={() => onChapterChange(safeIndex - 1)}
                  disabled={safeIndex === 0}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFECE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous Page</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChapterChange(safeIndex + 1)}
                  disabled={safeIndex === chapters.length - 1}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B5E43] px-5 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#144834] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#4CA882] dark:text-[#11161B]"
                >
                  <span>
                    {safeIndex === chapters.length - 1
                      ? 'Story Complete'
                      : 'Next Page'}
                  </span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Continuous Bedtime Story Scroll View */
        <div className="mx-auto max-w-3xl space-y-14 rounded-2xl border border-[#E2DDD3] bg-white px-6 py-10 sm:px-12 dark:border-[#2A343D] dark:bg-[#182026]">
          {chapters.map((chapter, chIdx) => {
            const chVoice = savedVoices.find(
              (v) => v.id === attachment?.chapterVoiceIds?.[chapter.id]
            );

            return (
              <article
                key={chapter.id}
                className={
                  chIdx > 0
                    ? 'border-t border-[#E2DDD3] pt-12 dark:border-[#2A343D]'
                    : ''
                }
              >
                <div className="mb-5">
                  <p className="font-ui text-xs font-medium tracking-wider text-[#5C635E] uppercase dark:text-[#A7B0B7]">
                    Chapter 0{chapter.chapterNumber} · {chapter.timeOfDay}
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-normal text-[#1F2421] sm:text-3xl dark:text-[#F2EFE9]">
                    {chapter.title}
                  </h2>
                </div>

                {chVoice && (
                  <div className="mb-6">
                    <AudioTrackPlayer
                      voice={chVoice}
                      scopeLabel={`Chapter 0${chapter.chapterNumber}`}
                      compact
                    />
                  </div>
                )}

                <StoryIllustration
                  src={chapter.imageSrc}
                  alt={chapter.imageAlt}
                  caption={chapter.caption}
                  chapterTitle={chapter.title}
                  chapterNumber={chapter.chapterNumber}
                  className="mb-7"
                />

                <div className="space-y-4">
                  {chapter.paragraphs.map((paragraph, pIdx) => {
                    const isOpening = chIdx === 0 && pIdx === 0;
                    return (
                      <p
                        key={paragraph.id}
                        className={`font-prose text-base leading-[1.85] text-[#1F2421] sm:text-[17px] dark:text-[#F2EFE9] ${
                          isOpening
                            ? 'first-letter:font-display first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#1B5E43] dark:first-letter:text-[#4CA882]'
                            : ''
                        }`}
                      >
                        {paragraph.text}
                      </p>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

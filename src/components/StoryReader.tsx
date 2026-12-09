/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileDown,
  Heart,
  Loader2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Sun,
  Upload,
  Volume2,
  Wind,
} from 'lucide-react';
import {
  StoryAudioAttachment,
  StoryChapter,
  StoryRecord,
  StoredVoiceRecord,
} from '@/types/story';
import { StoryIllustration } from '@/components/StoryIllustration';
import { AudioTrackPlayer } from '@/components/AudioTrackPlayer';
import { PostEngagementPanel } from '@/components/PostEngagementPanel';
import { downloadStoryAsPdf } from '@/utils/storyPdf';

type ReadingMode = 'spread' | 'scroll';

interface StoryReaderProps {
  story: StoryRecord;
  stories: StoryRecord[];
  onSelectStory: (storyId: string) => void;
  activeChapterIndex: number;
  onChapterChange: (index: number) => void;
  isDark: boolean;
  onToggleDark: () => void;
  isAmbientOn: boolean;
  onToggleAmbient: () => void;
  savedVoices: StoredVoiceRecord[];
  attachment?: StoryAudioAttachment;
  attachments: Record<string, StoryAudioAttachment>;
  onOpenVoiceStudio: (storyId?: string) => void;
  canManageContent: boolean;
  onBackToLibrary: () => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  narration: {
    isPlaying: boolean;
    isPaused: boolean;
    activeParagraphIndex: number | null;
    isSupported: boolean;
    autoAdvance: boolean;
    voices: SpeechSynthesisVoice[];
    selectedVoiceURI: string;
    setAutoAdvance: (value: boolean) => void;
    setSelectedVoiceURI: (uri: string) => void;
    updateSpeed: (speed: import('@/hooks/useStoryNarration').NarrationSpeed) => void;
    playFrom: (chapterIdx: number, paragraphIdx?: number) => void;
    togglePlayPause: () => void;
    stop: () => void;
  };
}

export function StoryReader({
  story,
  stories,
  onSelectStory,
  activeChapterIndex,
  onChapterChange,
  isDark,
  onToggleDark,
  isAmbientOn,
  onToggleAmbient,
  savedVoices,
  attachment,
  attachments = {},
  onOpenVoiceStudio,
  canManageContent,
  onBackToLibrary,
  isWishlisted,
  onToggleWishlist,
  narration,
}: StoryReaderProps) {
  const [readingMode, setReadingMode] = useState<ReadingMode>('spread');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    setPdfError(null);
    try {
      await downloadStoryAsPdf(story);
    } catch (error) {
      setPdfError(error instanceof Error ? error.message : 'Could not create the PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };
  const chapters = story.chapters;
  const safeIndex = Math.min(activeChapterIndex, Math.max(0, chapters.length - 1));
  const currentChapter = chapters[safeIndex];

  // Record reading progress in localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('zayd_read_stories_v1');
      const parsed = (raw ? JSON.parse(raw) : {}) as Record<string, { progressPercent: number; isFinished: boolean; lastReadAt: string }>;
      const percent = Math.round(((safeIndex + 1) / chapters.length) * 100);
      const isFinished = percent >= 100 || parsed[story.id]?.isFinished;
      parsed[story.id] = {
        progressPercent: Math.max(percent, parsed[story.id]?.progressPercent || 0),
        isFinished: Boolean(isFinished),
        lastReadAt: new Date().toISOString(),
      };
      localStorage.setItem('zayd_read_stories_v1', JSON.stringify(parsed));
    } catch {}
  }, [story.id, safeIndex, chapters.length]);

  const chapterVoiceId = currentChapter
    ? attachment?.chapterVoiceIds?.[currentChapter.id]
    : undefined;
  const chapterVoice = savedVoices.find((v) => v.id === chapterVoiceId);
  const fullStoryVoice = savedVoices.find(
    (v) => v.id === attachment?.fullStoryVoiceId
  );

  const progressPercent = Math.round(((safeIndex + 1) / chapters.length) * 100);

  const chapterColsClass =
    chapters.length === 1
      ? 'grid-cols-1'
      : chapters.length === 2
      ? 'grid-cols-2'
      : chapters.length === 3
      ? 'grid-cols-3'
      : chapters.length === 4
      ? 'grid-cols-4'
      : 'grid-cols-5';

  const promptColsClass =
    (story.prompts?.length ?? 0) === 1
      ? 'grid-cols-1'
      : (story.prompts?.length ?? 0) === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-3';

  return (
    <section
      aria-label={`Reading ${story.title}`}
      className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Top Navigation & Story Switcher Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-5 dark:border-[#2A343D]">
        <button
          type="button"
          onClick={onBackToLibrary}
          className="font-ui inline-flex items-center gap-1.5 text-xs font-medium text-[#5C635E] transition-colors hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Story Library</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-pressed={isWishlisted}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              isWishlisted
                ? 'border-[#A95F43]/40 bg-[#A95F43]/10 text-[#A95F43] dark:border-[#D6AD68]/40 dark:bg-[#D6AD68]/10 dark:text-[#D6AD68]'
                : 'border-[#E2DDD3] bg-white text-[#5C635E] hover:text-[#A95F43] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#A7B0B7] dark:hover:text-[#D6AD68]'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isWishlisted ? 'Saved to Wishlist' : 'Save to Wishlist'}</span>
          </button>

          {stories.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="font-ui text-xs text-[#5C635E] dark:text-[#A7B0B7]">
                Switch Story:
              </span>
              <select
                value={story.id}
                onChange={(e) => onSelectStory(e.target.value)}
                className="min-h-[38px] rounded-lg border border-[#E2DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
              >
                {stories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Story Header & Voice Track Player */}
      <div className="mb-6 rounded-2xl border border-[#E2DDD3] bg-white p-6 sm:p-8 dark:border-[#2A343D] dark:bg-[#182026]">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-ui text-xs font-medium text-[#1B5E43] uppercase dark:text-[#4CA882]">
              {story.authorName} &middot; {story.ageRange}
            </p>
            <h1 className="font-display mt-2 text-3xl font-normal text-[#1F2421] sm:text-4xl dark:text-[#F2EFE9]">
              {story.title}
            </h1>
            <p className="font-prose mt-2 max-w-2xl text-sm leading-relaxed text-[#5C635E] sm:text-base dark:text-[#A7B0B7]">
              {story.subtitle || story.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {story.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="font-ui rounded-full border border-[#E2DDD3] bg-[#FAF9F6] px-3 py-1 text-[11px] font-medium text-[#5C635E] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Audio Track Players */}
        {(fullStoryVoice || chapterVoice || narration.isSupported) && (
          <div className="mt-6 border-t border-[#E2DDD3] pt-5 dark:border-[#2A343D]">
            {fullStoryVoice && (
              <div className="mb-3">
                <AudioTrackPlayer
                  voice={fullStoryVoice}
                  scopeLabel="Full Story Narration"
                />
              </div>
            )}
            {!fullStoryVoice && chapterVoice && (
              <div className="mb-3">
                <AudioTrackPlayer
                  voice={chapterVoice}
                  scopeLabel={`Chapter 0${currentChapter.chapterNumber} Narration`}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {canManageContent && (
                <button
                  type="button"
                  onClick={() => onOpenVoiceStudio(story.id)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1F2421] whitespace-nowrap shrink-0 hover:bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Voice Studio</span>
                </button>
              )}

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
            onClick={() => void handleDownloadPdf()}
            disabled={isExportingPdf}
            aria-label={`Download ${story.title} as PDF`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1B5E43]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B5E43] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B5E43]/5 disabled:cursor-wait disabled:opacity-60 dark:border-[#4CA882]/40 dark:bg-[#11161B] dark:text-[#4CA882]"
          >
            {isExportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isExportingPdf ? 'Preparing PDF…' : 'Download as PDF'}</span>
          </button>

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
          Chapter 0{currentChapter.chapterNumber} of 0{chapters.length} ({progressPercent}%)
        </p>
      </div>

      {pdfError && (
        <p role="alert" className="mb-4 rounded-lg border border-[#9A3412]/20 bg-[#9A3412]/5 px-3 py-2 text-xs text-[#9A3412] dark:text-[#FBBF24]">
          {pdfError}
        </p>
      )}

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
                Page {currentChapter.chapterNumber} / {chapters.length} ({progressPercent}%)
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
            <div className="flex flex-col lg:col-span-6">
              <StoryIllustration
                src={currentChapter.imageSrc}
                alt={currentChapter.imageAlt}
                caption={currentChapter.caption}
                chapterTitle={currentChapter.title}
                chapterNumber={currentChapter.chapterNumber}
                visualNote={currentChapter.visualNote}
                hue={story.hue}
              />

              {chapters.length > 1 && (
                <div
                  className={`mt-6 grid gap-2 border-t border-[#E2DDD3] pt-5 dark:border-[#2A343D] ${chapterColsClass}`}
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

            <div className="flex flex-col lg:col-span-6">
              <div className="flex-1">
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

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#E2DDD3] pt-5 dark:border-[#2A343D]">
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
                  visualNote={chapter.visualNote}
                  hue={story.hue}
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

      {story.prompts && story.prompts.length > 0 && (
        <section
          aria-label="Talk about it"
          className="mt-10 rounded-2xl border border-[#E2DDD3] bg-[#F4F1EA] p-6 sm:p-8 dark:border-[#2A343D] dark:bg-[#182026]"
        >
          <p className="font-ui text-xs font-semibold tracking-wide text-[#1B5E43] uppercase dark:text-[#4CA882]">
            Family Reflection
          </p>
          <h2 className="font-display mt-1 text-2xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
            Talk About It
          </h2>
          <div className={`mt-5 grid grid-cols-1 gap-4 ${promptColsClass}`}>
            {story.prompts.map((prompt, pIdx) => (
              <div
                key={prompt.title}
                className="rounded-xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#11161B]"
              >
                <span className="font-ui text-xs font-semibold tabular-nums text-[#1B5E43] dark:text-[#4CA882]">
                  0{pIdx + 1}
                </span>
                <h3 className="font-display mt-1.5 text-lg text-[#1F2421] dark:text-[#F2EFE9]">
                  {prompt.title}
                </h3>
                <p className="font-prose mt-2 text-sm leading-relaxed text-[#5C635E] dark:text-[#A7B0B7]">
                  {prompt.question}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <PostEngagementPanel postId={story.id} title={story.title} />
    </section>
  );
}

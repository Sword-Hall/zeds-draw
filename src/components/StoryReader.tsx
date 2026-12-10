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
  Wind,
} from 'lucide-react';
import {
  StoryAudioAttachment,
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#D4C3A3] pb-5 dark:border-[#334137]">
        <button
          type="button"
          onClick={onBackToLibrary}
          className="font-ui inline-flex items-center gap-1.5 text-xs font-medium text-[#645847] transition-colors hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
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
                ? 'border-[#B18A52]/60 bg-[#B18A52]/12 text-[#8B6735] dark:border-[#C99F61]/50 dark:bg-[#C99F61]/15 dark:text-[#C99F61]'
                : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#645847] hover:text-[#8B6735] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96] dark:hover:text-[#C99F61]'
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
              <span className="font-ui text-xs text-[#736553] dark:text-[#B8AC96]">
                Switch Story:
              </span>
              <select
                value={story.id}
                onChange={(e) => onSelectStory(e.target.value)}
                className="min-h-[38px] rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#3B3328] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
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
      <div className="mb-6 rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              {story.authorName} &middot; {story.ageRange}
            </p>
            <h1 className="font-display mt-2 text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9]">
              {story.title}
            </h1>
            <p className="font-prose mt-2 max-w-2xl text-sm leading-relaxed text-[#645847] sm:text-base dark:text-[#DED2B8]">
              {story.subtitle || story.description}
            </p>
          </div>

          {story.tags.length > 0 && (
            <p className="font-ui text-xs font-medium text-[#736553] dark:text-[#B8AC96]">
              {story.tags.slice(0, 3).join(' · ')}
            </p>
          )}
        </div>

        {/* Audio Track Players */}
        {(fullStoryVoice || chapterVoice || narration.isSupported) && (
          <div className="mt-6 border-t border-[#D4C3A3] pt-5 dark:border-[#334137]">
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
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#3B3328] whitespace-nowrap hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                >
                  <Upload className="h-3.5 w-3.5 text-[#516446] dark:text-[#879A78]" aria-hidden="true" />
                  <span>Open Voice Studio</span>
                </button>
              )}

              {narration.isSupported && (
                <button
                  type="button"
                  onClick={narration.togglePlayPause}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#645847] whitespace-nowrap hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#DED2B8]"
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
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] text-[#645847] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#DED2B8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Storybook Workspace Toolbar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D4C3A3] bg-[#F1ECE1]/70 p-3.5 dark:border-[#334137] dark:bg-[#1E2620]">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Reading view mode"
            className="inline-flex items-center rounded-lg border border-[#D4C3A3] bg-[#F9F7F1] p-1 dark:border-[#334137] dark:bg-[#161C18]"
          >
            <button
              type="button"
              onClick={() => setReadingMode('spread')}
              className={`inline-flex min-h-[36px] shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                readingMode === 'spread'
                  ? 'bg-[#244B37] text-[#F7EFE0] dark:bg-[#3A6F52] dark:text-[#F0E5C9]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Page Spread</span>
            </button>
            <button
              type="button"
              onClick={() => setReadingMode('scroll')}
              className={`inline-flex min-h-[36px] shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                readingMode === 'scroll'
                  ? 'bg-[#244B37] text-[#F7EFE0] dark:bg-[#3A6F52] dark:text-[#F0E5C9]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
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
            className="btn-organic inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-[#244B37]/30 bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#244B37] whitespace-nowrap transition-colors hover:bg-[#F9F7F1] disabled:cursor-wait disabled:opacity-60 dark:border-[#879A78]/40 dark:bg-[#161C18] dark:text-[#879A78]"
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
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#3B3328] whitespace-nowrap transition-colors hover:bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#C99F61]" aria-hidden="true" />
                <span>Daylight Paper</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#244B37]" aria-hidden="true" />
                <span>Bedtime Dusk</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleAmbient}
            aria-pressed={isAmbientOn}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              isAmbientOn
                ? 'border-[#244B37] bg-[#244B37]/10 text-[#244B37] dark:border-[#879A78] dark:bg-[#879A78]/15 dark:text-[#879A78]'
                : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#3B3328] hover:bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]'
            }`}
          >
            <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAmbientOn ? 'Breeze On' : 'Evening Breeze'}</span>
          </button>
        </div>

        <p className="font-ui text-xs tabular-nums text-[#645847] dark:text-[#B8AC96]">
          Chapter 0{currentChapter.chapterNumber} of 0{chapters.length} ({progressPercent}%)
        </p>
      </div>

      {pdfError && (
        <p role="alert" className="mb-4 rounded-lg border border-[#9B442E]/25 bg-[#9B442E]/10 px-3 py-2 text-xs text-[#9B442E] dark:text-[#F3B59B]">
          {pdfError}
        </p>
      )}

      {/* Mode 1: Illustrated Two-Column Page Spread */}
      {readingMode === 'spread' ? (
        <div className="rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-8 lg:p-10 dark:border-[#334137] dark:bg-[#1E2620]">
          <div className="mb-8">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#736553] dark:text-[#B8AC96]">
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
            <div className="h-1 w-full overflow-hidden rounded-full bg-[#F1ECE1] dark:bg-[#334137]">
              <div
                className="h-full origin-left bg-[#244B37] transition-transform duration-300 ease-out dark:bg-[#879A78]"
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
                  className={`mt-6 grid gap-2 border-t border-[#D4C3A3] pt-5 dark:border-[#334137] ${chapterColsClass}`}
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
                            ? 'border-[#244B37] bg-[#244B37]/10 text-[#244B37] dark:border-[#879A78] dark:bg-[#879A78]/15 dark:text-[#F0E5C9]'
                            : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#645847] hover:border-[#244B37]/45 hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96]'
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
                <h2 className="font-display text-2xl font-normal tracking-tight text-[#244B37] sm:text-3xl dark:text-[#F0E5C9]">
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
                        className={`font-prose text-base leading-[1.85] text-[#3B3328] sm:text-[17px] dark:text-[#F0E5C9] ${
                          isSpoken
                            ? '-mx-3.5 rounded-lg bg-[#879A78]/15 p-3.5 dark:bg-[#879A78]/15'
                            : ''
                        } ${
                          isOpeningParagraph
                            ? 'first-letter:font-display first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-5xl first-letter:leading-none first-letter:font-semibold first-letter:text-[#244B37] dark:first-letter:text-[#C99F61]'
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
                    className="mt-8 rounded-xl border border-[#D4C3A3] bg-[#FFFFFF] p-4 dark:border-[#334137] dark:bg-[#161C18]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-ui text-xs font-semibold tracking-wide text-[#8B6735] uppercase dark:text-[#C99F61]">
                        {currentChapter.glossary.term}
                      </span>
                      {currentChapter.glossary.arabic && (
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-prose text-base text-[#244B37] dark:text-[#F0E5C9]"
                        >
                          {currentChapter.glossary.arabic}
                        </span>
                      )}
                    </div>
                    <p className="font-ui mt-1 text-xs italic text-[#736553] dark:text-[#B8AC96]">
                      Pronounced: {currentChapter.glossary.pronunciation}
                    </p>
                    <p className="font-prose mt-2 text-sm leading-relaxed text-[#3B3328] dark:text-[#DED2B8]">
                      {currentChapter.glossary.meaning}
                    </p>
                  </aside>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#D4C3A3] pt-5 dark:border-[#334137]">
                <button
                  type="button"
                  onClick={() => onChapterChange(safeIndex - 1)}
                  disabled={safeIndex === 0}
                  className="btn-organic inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#3B3328] whitespace-nowrap transition-colors hover:bg-[#F1ECE1] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous Page</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChapterChange(safeIndex + 1)}
                  disabled={safeIndex === chapters.length - 1}
                  className="btn-organic inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-sm font-medium text-[#F7EFE0] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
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
        <div className="mx-auto max-w-3xl space-y-14 rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] px-6 py-10 sm:px-12 dark:border-[#334137] dark:bg-[#1E2620]">
          {chapters.map((chapter, chIdx) => {
            const chVoice = savedVoices.find(
              (v) => v.id === attachment?.chapterVoiceIds?.[chapter.id]
            );

            return (
              <article
                key={chapter.id}
                className={
                  chIdx > 0
                    ? 'border-t border-[#D4C3A3] pt-12 dark:border-[#334137]'
                    : ''
                }
              >
                <div className="mb-5">
                  <p className="font-ui text-xs font-medium tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
                    Chapter 0{chapter.chapterNumber} · {chapter.timeOfDay}
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-normal text-[#244B37] sm:text-3xl dark:text-[#F0E5C9]">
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
                        className={`font-prose text-base leading-[1.85] text-[#3B3328] sm:text-[17px] dark:text-[#F0E5C9] ${
                          isOpening
                            ? 'first-letter:font-display first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-5xl first-letter:leading-none first-letter:font-semibold first-letter:text-[#244B37] dark:first-letter:text-[#C99F61]'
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
          className="mt-10 rounded-2xl border border-[#D4C3A3] bg-[#F1ECE1]/55 p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]"
        >
          <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
            Family Reflection
          </p>
          <h2 className="font-display mt-1 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
            Talk About It
          </h2>
          <div className={`mt-5 grid grid-cols-1 gap-4 ${promptColsClass}`}>
            {story.prompts.map((prompt, pIdx) => (
              <div
                key={prompt.title}
                className="paper-card rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-5 dark:border-[#334137] dark:bg-[#161C18]"
              >
                <span className="font-ui text-xs font-semibold tabular-nums text-[#8B6735] dark:text-[#C99F61]">
                  0{pIdx + 1}
                </span>
                <h3 className="font-display mt-1.5 text-lg text-[#244B37] dark:text-[#F0E5C9]">
                  {prompt.title}
                </h3>
                <p className="font-prose mt-2 text-sm leading-relaxed text-[#645847] dark:text-[#DED2B8]">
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

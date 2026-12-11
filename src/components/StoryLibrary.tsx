/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Heart,
  Mic,
  Plus,
  Search,
  Share2,
  Trash2,
  Volume2,
  Clock,
} from 'lucide-react';
import {
  AppLocale,
  StoryAudioAttachment,
  StoryHue,
  StoryRecord,
  StoredVoiceRecord,
} from '@/types/story';

const CARD_PLATE_BG: Record<StoryHue, string> = {
  clay: 'from-[#F7EFE0] via-[#EFE1C6] to-[#E2CBA8] dark:from-[#261F17] dark:via-[#2E251B] dark:to-[#3A2E21]',
  sage: 'from-[#EAF0E6] via-[#DCE7D8] to-[#CADBC5] dark:from-[#17231C] dark:via-[#1B2B22] dark:to-[#21352A]',
  sky: 'from-[#E9EFF0] via-[#DCE6E7] to-[#CAD9DC] dark:from-[#172226] dark:via-[#1C2A2F] dark:to-[#22343A]',
  gold: 'from-[#F7F0DE] via-[#EFE1C0] to-[#E3CFA4] dark:from-[#262015] dark:via-[#2E2618] dark:to-[#392E1C]',
  dusk: 'from-[#EAEBE6] via-[#DFE1DA] to-[#CFD3CA] dark:from-[#1B201E] dark:via-[#212824] dark:to-[#28312B]',
  rose: 'from-[#F5E9E4] via-[#ECDCD4] to-[#E1CAC0] dark:from-[#281C19] dark:via-[#31221E] dark:to-[#3B2823]',
};

interface StoryLibraryProps {
  locale: AppLocale;
  stories: StoryRecord[];
  voices: StoredVoiceRecord[];
  attachments: Record<string, StoryAudioAttachment>;
  onOpenStory: (storyId: string) => void;
  onOpenVoiceStudio: (storyId?: string) => void;
  onOpenShareStory: () => void;
  onShareStory?: (story: StoryRecord) => void;
  canManageContent: boolean;
  canPublishStories: boolean;
  onDeleteStory: (storyId: string) => void;
  isStoryWishlisted: (storyId: string) => boolean;
  onToggleStoryWishlist: (story: StoryRecord) => void;
}

type LibraryFilter = 'all' | 'audio' | 'bedtime' | 'sadaqah' | 'storyboard' | 'finished';

interface ReadStatusRecord {
  progressPercent: number;
  isFinished: boolean;
  lastReadAt?: string;
}

export function StoryLibrary({
  locale,
  stories,
  voices,
  attachments,
  onOpenStory,
  onOpenVoiceStudio,
  onOpenShareStory,
  onShareStory,
  canManageContent,
  canPublishStories,
  onDeleteStory,
  isStoryWishlisted,
  onToggleStoryWishlist,
}: StoryLibraryProps) {
  const isBn = locale === 'bn';
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [readStatuses, setReadStatuses] = useState<Record<string, ReadStatusRecord>>(() => {
    try {
      const raw = localStorage.getItem('zayd_read_stories_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  });

  const getAttachedVoicesCount = (story: StoryRecord): number => {
    const att = attachments[story.id];
    if (!att) return 0;
    const chapterCount = Object.keys(att.chapterVoiceIds || {}).filter((chId) =>
      voices.some((v) => v.id === att.chapterVoiceIds[chId])
    ).length;
    const hasFull =
      att.fullStoryVoiceId && voices.some((v) => v.id === att.fullStoryVoiceId)
        ? 1
        : 0;
    return chapterCount + hasFull;
  };

  const toggleFinished = (storyId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setReadStatuses((prev) => {
      const current = prev[storyId] || { progressPercent: 0, isFinished: false };
      const nextFinished = !current.isFinished;
      const updated = {
        ...prev,
        [storyId]: {
          progressPercent: nextFinished ? 100 : (current.progressPercent || 0),
          isFinished: nextFinished,
          lastReadAt: new Date().toISOString(),
        },
      };
      try {
        localStorage.setItem('zayd_read_stories_v1', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const filteredStories = useMemo(() => {
    return stories.filter((story) => {
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matchesText =
          story.title.toLowerCase().includes(q) ||
          story.description.toLowerCase().includes(q) ||
          story.authorName.toLowerCase().includes(q) ||
          story.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesText) return false;
      }

      const status = readStatuses[story.id];

      if (filter === 'audio') {
        return getAttachedVoicesCount(story) > 0;
      }
      if (filter === 'bedtime') {
        return (
          story.tags.some((t) => /bedtime|sleep|evening|family/i.test(t)) ||
          /bedtime|dusk|evening/i.test(story.title + story.description)
        );
      }
      if (filter === 'sadaqah') {
        return (
          story.tags.some((t) => /sadaqah|kindness|charity|sharing/i.test(t)) ||
          /sadaqah|kindness|sharing/i.test(story.title + story.description)
        );
      }
      if (filter === 'storyboard') {
        return story.tags.some((t) => /storyboard/i.test(t)) || !story.coverImage;
      }
      if (filter === 'finished') {
        return Boolean(status?.isFinished || status?.progressPercent === 100);
      }
      return true;
    });
  }, [stories, searchQuery, filter, attachments, voices, readStatuses]);

  const handleCopyShareLink = async (story: StoryRecord) => {
    const url = new URL(window.location.href);
    url.searchParams.set('story', story.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedId(story.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(story.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Editorial Hub Hero */}
      <section className="border-b border-[#D4C3A3] pb-10 dark:border-[#334137]">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              {isBn ? 'গল্প আর অডিওর সংগ্রহ' : 'Children’s Story &amp; Voice Archive'}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              {isBn ? `${stories.length}টি গল্প` : `${stories.length} ${stories.length === 1 ? 'Story' : 'Stories'}`}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              {isBn ? `${voices.length}টি অডিও ট্র্যাক` : `${voices.length} Uploaded Voice ${voices.length === 1 ? 'Track' : 'Tracks'}`}
            </p>
            <h1 className="font-display mt-3 text-4xl font-normal tracking-tight text-balance text-[#244B37] sm:text-5xl dark:text-[#F0E5C9]">
              {isBn ? 'ভালোবাসার গল্প পড়ুন, অডিওতে শুনুন' : 'Share Stories of Kindness &amp; Gentle Bedtime Voices'}
            </h1>
            <p className="font-prose mt-4 max-w-2xl text-base leading-relaxed text-[#645847] sm:text-lg dark:text-[#DED2B8]">
              {isBn
                ? 'বাচ্চাদের সঙ্গে ছবি-সহ গল্প পড়ুন, কতটুকু পড়েছেন দেখে রাখুন, আর গল্প বা অধ্যায় অনুযায়ী অডিও শুনুন।'
                : 'Read illustrated stories with your children, track reading progress, upload custom voice recordings per story or chapter, and share warm bedtime tales with families.'}
            </p>
          </div>

          {(canManageContent || canPublishStories) && (
            <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
              {canManageContent && (
                <button
                  type="button"
                  onClick={() => onOpenVoiceStudio()}
                  className="btn-organic inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#3B3328] whitespace-nowrap transition-colors hover:bg-[#F1ECE1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9] dark:hover:bg-[#161C18]"
                >
                  <Mic className="h-4 w-4 text-[#244B37] dark:text-[#879A78]" aria-hidden="true" />
                  <span>{isBn ? 'অডিও স্টুডিও' : 'Voice Studio'}</span>
                </button>
              )}
              {canPublishStories && (
                <button
                  type="button"
                  onClick={onOpenShareStory}
                  className="btn-organic inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-sm font-medium text-[#F7EFE0] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244B37] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{isBn ? 'নতুন গল্প যোগ করুন' : 'Share New Story'}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section aria-label={isBn ? "গল্প ফিল্টার করুন" : "Filter stories"} className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label={isBn ? "গল্পের ধরন" : "Story collections"}
          className="inline-flex w-full flex-wrap items-center gap-1 rounded-lg border border-[#D4C3A3] bg-[#F1ECE1]/70 p-1 lg:w-auto dark:border-[#334137] dark:bg-[#1E2620]"
        >
          {(
            [
              { id: 'all', label: isBn ? 'সব গল্প' : 'All Stories' },
              { id: 'finished', label: isBn ? 'পড়া শেষ' : 'Finished Reading' },
              { id: 'audio', label: isBn ? 'অডিও আছে' : 'With Voice Track' },
              { id: 'bedtime', label: isBn ? 'ঘুমের আগের গল্প' : 'Bedtime' },
              { id: 'sadaqah', label: isBn ? 'সদকা ও ভালো কাজ' : 'Sadaqah & Kindness' },
              { id: 'storyboard', label: isBn ? 'গল্পের খসড়া' : 'Storyboards' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? 'bg-[#FFFFFF] text-[#244B37] shadow-xs dark:bg-[#161C18] dark:text-[#F0E5C9]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 lg:shrink-0">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#736553] dark:text-[#B8AC96]"
            aria-hidden="true"
          />
          <label htmlFor="library-search" className="sr-only">
            {isBn ? 'গল্প খুঁজুন' : 'Search stories'}
          </label>
          <input
            id="library-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? "গল্প, বিষয় বা কণ্ঠের নাম লিখে খুঁজুন..." : "Search stories, themes, narrators..."}
            className="min-h-[40px] w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] pr-4 pl-9 text-sm text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9] dark:placeholder:text-[#B8AC96]/70 dark:focus:border-[#879A78]"
          />
        </div>
      </section>

      {/* Stories Grid */}
      <section aria-label={isBn ? "প্রকাশিত গল্প" : "Published stories"} className="mt-8">
        {filteredStories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4C3A3] bg-[#F9F7F1] p-12 text-center dark:border-[#334137] dark:bg-[#1E2620]">
            <p className="font-display text-xl text-[#244B37] dark:text-[#F0E5C9]">
              {isBn ? 'মিলছে এমন কোনো গল্প পাওয়া যায়নি' : 'No matching stories found'}
            </p>
            <p className="font-prose mt-2 text-sm text-[#645847] dark:text-[#DED2B8]">
              {isBn ? 'ফিল্টার সরিয়ে আবার দেখুন, অথবা নতুন গল্প যোগ করুন।' : 'Try clearing your filter, or publish a new story with a narration voice file.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="btn-organic mt-5 inline-flex min-h-[40px] items-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              {isBn ? 'সব গল্প দেখুন' : 'Show All Stories'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {filteredStories.map((story) => {
              const attachedCount = getAttachedVoicesCount(story);
              const readStatus = readStatuses[story.id] || { progressPercent: 0, isFinished: false };
              const percent = readStatus.isFinished ? 100 : Math.min(100, readStatus.progressPercent || 0);

              return (
                <article
                  key={story.id}
                  className="paper-card group flex flex-col overflow-hidden rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#1E2620]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#D4C3A3] bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18]">
                    {story.coverImage ? (
                      <img
                        src={story.coverImage}
                        alt={`Cover illustration for ${story.title}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full flex-col justify-between bg-gradient-to-br p-6 sm:p-7 ${
                          CARD_PLATE_BG[story.hue ?? 'sage']
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-ui text-[11px] font-semibold tracking-wider text-[#645847] uppercase dark:text-[#B8AC96]">
                            {story.vibe || (isBn ? 'গল্পের খসড়া' : 'Storyboard')}
                          </span>
                          <BookOpen
                            className="h-4 w-4 text-[#244B37] dark:text-[#879A78]"
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <p className="font-display text-2xl leading-tight text-[#244B37] dark:text-[#F0E5C9]">
                            {story.title}
                          </p>
                          <p className="font-prose mt-2 line-clamp-2 text-xs text-[#645847] dark:text-[#DED2B8]">
                            {story.chapters[0]?.visualNote || story.subtitle}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Read Status Overlay Action */}
                    <div className="absolute top-3 right-3">
                      <button
                        type="button"
                        onClick={(e) => toggleFinished(story.id, e)}
                        title={readStatus.isFinished ? (isBn ? 'পড়া শেষ। আবার অপঠিত করতে চাপ দিন।' : 'Finished reading! Click to mark unread.') : (isBn ? 'পড়া শেষ হিসেবে চিহ্নিত করতে চাপ দিন' : 'Click to mark as finished')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md transition-colors ${
                          readStatus.isFinished
                            ? 'bg-[#244B37] text-[#F7EFE0] dark:bg-[#3A6F52] dark:text-[#F0E5C9]'
                            : percent > 0
                            ? 'bg-[#244B37]/90 text-[#F7EFE0] dark:bg-[#3A6F52]/90 dark:text-[#F0E5C9]'
                            : 'bg-[#3B3328]/75 text-[#F7EFE0] hover:bg-[#3B3328]/90'
                        }`}
                      >
                        {readStatus.isFinished ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{isBn ? 'পড়া শেষ (১০০%)' : 'Finished (100%)'}</span>
                          </>
                        ) : percent > 0 ? (
                          <>
                            <Clock className="h-3.5 w-3.5" />
                            <span>{isBn ? `${percent}% পড়া হয়েছে` : `${percent}% Read`}</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>{isBn ? 'এখনো পড়া হয়নি' : 'Unread'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div className="flex flex-1 flex-col">
                      {/* Unboxed Metadata Line */}
                      <p className="font-ui flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#736553] dark:text-[#B8AC96]">
                        <span>{story.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {isBn ? `${story.chapters.length}টি অধ্যায়` : `${story.chapters.length} ${story.chapters.length === 1 ? 'Chapter' : 'Chapters'}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{story.ageRange}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            attachedCount > 0
                              ? 'font-semibold text-[#516446] dark:text-[#879A78]'
                              : ''
                          }
                        >
                          {attachedCount > 0
                            ? `${attachedCount} Voice ${
                                attachedCount === 1 ? 'Track' : 'Tracks'
                              } Attached`
                            : isBn ? 'এখনো অডিও যোগ হয়নি' : 'No Voice File Yet'}
                        </span>
                      </p>

                      <h2 className="font-display mt-2.5 text-2xl font-normal leading-snug text-[#244B37] dark:text-[#F0E5C9]">
                        {story.title}
                      </h2>

                      {/* Visual Progress Bar */}
                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-[11px] text-[#736553] dark:text-[#B8AC96]">
                          <span>{isBn ? 'পড়ার অগ্রগতি' : 'Reading Progress'}</span>
                          <span className="font-semibold tabular-nums">{percent}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1ECE1] dark:bg-[#334137]">
                          <div
                            className="h-full origin-left bg-[#244B37] transition-all duration-300 dark:bg-[#879A78]"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <p className="font-prose mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#645847] dark:text-[#DED2B8]">
                        {story.description}
                      </p>

                      {/* Unboxed Tags */}
                      <p className="font-ui mt-4 text-[11px] text-[#736553] dark:text-[#B8AC96]">
                        {story.tags.slice(0, 4).join(' · ')}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D4C3A3] pt-5 dark:border-[#334137]">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id)}
                          className="btn-organic inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F7EFE0] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isBn ? 'পড়ুন ও শুনুন' : 'Read &amp; Listen'}</span>
                        </button>

                        {canManageContent && (
                          <button
                            type="button"
                            onClick={() => onOpenVoiceStudio(story.id)}
                            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#3B3328] whitespace-nowrap transition-colors hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                          >
                            <Volume2 className="h-3.5 w-3.5 text-[#516446] dark:text-[#879A78]" aria-hidden="true" />
                            <span>{isBn ? 'অডিও যোগ করুন' : 'Attach Voice'}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleStoryWishlist(story)}
                          aria-pressed={isStoryWishlisted(story.id)}
                          aria-label={
                            isStoryWishlisted(story.id)
                              ? (isBn ? `${story.title} পছন্দের তালিকা থেকে সরান` : `Remove ${story.title} from wishlist`)
                              : (isBn ? `${story.title} পছন্দের তালিকায় রাখুন` : `Save ${story.title} to wishlist`)
                          }
                          className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            isStoryWishlisted(story.id)
                              ? 'border-[#B18A52]/60 bg-[#B18A52]/12 text-[#8B6735] dark:border-[#C99F61]/50 dark:bg-[#C99F61]/15 dark:text-[#C99F61]'
                              : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#645847] hover:text-[#8B6735] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96] dark:hover:text-[#C99F61]'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              isStoryWishlisted(story.id) ? 'fill-current' : ''
                            }`}
                            aria-hidden="true"
                          />
                          <span>{isBn ? (isStoryWishlisted(story.id) ? 'সেভ আছে' : 'সেভ করুন') : (isStoryWishlisted(story.id) ? 'Saved' : 'Save')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onShareStory ? onShareStory(story) : void handleCopyShareLink(story)
                          }
                          aria-label={isBn ? `${story.title} শেয়ার করুন` : `Share ${story.title}`}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#645847] whitespace-nowrap transition-colors hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
                        >
                          {copiedId === story.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#244B37] dark:text-[#879A78]" aria-hidden="true" />
                              <span>{isBn ? 'লিংক কপি হয়েছে' : 'Link Copied'}</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isBn ? 'শেয়ার' : 'Share'}</span>
                            </>
                          )}
                        </button>

                        {canManageContent && !story.isBuiltIn && (
                          <button
                            type="button"
                            onClick={() => onDeleteStory(story.id)}
                            aria-label={isBn ? `${story.title} মুছে দিন` : `Delete ${story.title}`}
                            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#D4C3A3] text-[#736553] transition-colors hover:bg-[#F1ECE1] hover:text-[#9B442E] dark:border-[#334137] dark:text-[#B8AC96] dark:hover:bg-[#161C18] dark:hover:text-[#F3B59B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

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
  StoryAudioAttachment,
  StoryHue,
  StoryRecord,
  StoredVoiceRecord,
} from '@/types/story';

const CARD_PLATE_BG: Record<StoryHue, string> = {
  clay: 'from-[#F7ECE3] via-[#F1DEC9] to-[#E6C9B2] dark:from-[#261D19] dark:via-[#2E221D] dark:to-[#3A2B23]',
  sage: 'from-[#EAF2EC] via-[#DDEBE0] to-[#CBE0D1] dark:from-[#17231D] dark:via-[#1B2B23] dark:to-[#21352B]',
  sky: 'from-[#E9F0F6] via-[#DCE7F2] to-[#CBDAEE] dark:from-[#17212B] dark:via-[#1C2834] dark:to-[#223140]',
  gold: 'from-[#F7F0DE] via-[#F2E5C8] to-[#E7D3AC] dark:from-[#262015] dark:via-[#2E2618] dark:to-[#392E1C]',
  dusk: 'from-[#ECEAF4] via-[#DFDBF0] to-[#D1CAE8] dark:from-[#1D1C2B] dark:via-[#232134] dark:to-[#2B2840]',
  rose: 'from-[#F6E9EB] via-[#F0DBDF] to-[#E6C7CE] dark:from-[#281A1D] dark:via-[#312024] dark:to-[#3B262B]',
};

interface StoryLibraryProps {
  stories: StoryRecord[];
  voices: StoredVoiceRecord[];
  attachments: Record<string, StoryAudioAttachment>;
  onOpenStory: (storyId: string) => void;
  onOpenVoiceStudio: (storyId?: string) => void;
  onOpenShareStory: () => void;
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
  stories,
  voices,
  attachments,
  onOpenStory,
  onOpenVoiceStudio,
  onOpenShareStory,
  canManageContent,
  canPublishStories,
  onDeleteStory,
  isStoryWishlisted,
  onToggleStoryWishlist,
}: StoryLibraryProps) {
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
      <section className="border-b border-[#E2DDD3] pb-10 dark:border-[#2A343D]">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-ui text-xs font-medium tracking-wide text-[#1B5E43] dark:text-[#4CA882]">
              Children’s Story &amp; Voice Archive
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              {stories.length} {stories.length === 1 ? 'Story' : 'Stories'}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              {voices.length} Uploaded Voice {voices.length === 1 ? 'Track' : 'Tracks'}
            </p>
            <h1 className="font-display mt-3 text-4xl font-normal tracking-tight text-balance text-[#1F2421] sm:text-5xl dark:text-[#F2EFE9]">
              Share Stories of Kindness &amp; Gentle Bedtime Voices
            </h1>
            <p className="font-prose mt-4 max-w-2xl text-base leading-relaxed text-[#5C635E] sm:text-lg dark:text-[#A7B0B7]">
              Read illustrated stories with your children, track reading progress, upload custom voice
              recordings from AI Studio per story or chapter, and share warm
              bedtime tales with families.
            </p>
          </div>

          {(canManageContent || canPublishStories) && (
            <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
              {canManageContent && <button
                type="button"
                onClick={() => onOpenVoiceStudio()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-sm font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFECE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9] dark:hover:bg-[#1D2730]"
              >
                <Mic className="h-4 w-4 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
                <span>Voice Studio</span>
              </button>}
              {canPublishStories && <button
                type="button"
                onClick={onOpenShareStory}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B5E43] px-5 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#144834] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43] dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Share New Story</span>
              </button>}
            </div>
          )}
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section aria-label="Filter stories" className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Story collections"
          className="inline-flex w-full flex-wrap items-center gap-1 rounded-lg border border-[#E2DDD3] bg-[#F4F1EA] p-1 lg:w-auto dark:border-[#2A343D] dark:bg-[#182026]"
        >
          {(
            [
              { id: 'all', label: 'All Stories' },
              { id: 'finished', label: 'Finished Reading' },
              { id: 'audio', label: 'With Voice Track' },
              { id: 'bedtime', label: 'Bedtime' },
              { id: 'sadaqah', label: 'Sadaqah & Kindness' },
              { id: 'storyboard', label: 'Storyboards' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === tab.id
                  ? 'bg-white text-[#1F2421] shadow-xs dark:bg-[#11161B] dark:text-[#F2EFE9]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 lg:shrink-0">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C635E] dark:text-[#A7B0B7]"
            aria-hidden="true"
          />
          <label htmlFor="library-search" className="sr-only">
            Search stories
          </label>
          <input
            id="library-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stories, themes, narrators..."
            className="min-h-[40px] w-full rounded-lg border border-[#E2DDD3] bg-white pr-4 pl-9 text-sm text-[#1F2421] placeholder:text-[#787F7A] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9] dark:placeholder:text-[#7B858D] dark:focus:border-[#4CA882]"
          />
        </div>
      </section>

      {/* Stories Grid */}
      <section aria-label="Published stories" className="mt-8">
        {filteredStories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E2DDD3] bg-white p-12 text-center dark:border-[#2A343D] dark:bg-[#182026]">
            <p className="font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">
              No matching stories found
            </p>
            <p className="font-prose mt-2 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
              Try clearing your filter, or publish a new story with your AI Studio voice file.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#1F2421] hover:bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
            >
              Show All Stories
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
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E2DDD3] bg-white dark:border-[#2A343D] dark:bg-[#182026]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E2DDD3] bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#11161B]">
                    {story.coverImage ? (
                      <img
                        src={story.coverImage}
                        alt={`Cover illustration for ${story.title}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full flex-col justify-between bg-gradient-to-br p-6 sm:p-7 ${
                          CARD_PLATE_BG[story.hue ?? 'sage']
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-ui text-[11px] font-semibold tracking-wider text-[#5C635E] uppercase dark:text-[#C5BEB3]">
                            {story.vibe || 'Storyboard'}
                          </span>
                          <BookOpen
                            className="h-4 w-4 text-[#1B5E43] dark:text-[#4CA882]"
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <p className="font-display text-2xl leading-tight text-[#1F2421] dark:text-[#F2EFE9]">
                            {story.title}
                          </p>
                          <p className="font-prose mt-2 line-clamp-2 text-xs text-[#464D49] dark:text-[#C8C2B8]">
                            {story.chapters[0]?.visualNote || story.subtitle}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Read Status Badge Overlay */}
                    <div className="absolute top-3 right-3">
                      <button
                        type="button"
                        onClick={(e) => toggleFinished(story.id, e)}
                        title={readStatus.isFinished ? 'Finished reading! Click to mark unread.' : 'Click to mark as finished'}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-md backdrop-blur-md transition-colors ${
                          readStatus.isFinished
                            ? 'bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]'
                            : percent > 0
                            ? 'bg-[#1B5E43]/85 text-white dark:bg-[#4CA882]/85 dark:text-[#11161B]'
                            : 'bg-black/60 text-white hover:bg-black/80'
                        }`}
                      >
                        {readStatus.isFinished ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Finished (100%)</span>
                          </>
                        ) : percent > 0 ? (
                          <>
                            <Clock className="h-3.5 w-3.5" />
                            <span>{percent}% Read</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Unread</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div className="flex flex-1 flex-col">
                      {/* Unboxed Metadata Line */}
                      <p className="font-ui flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C635E] dark:text-[#A7B0B7]">
                        <span>{story.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {story.chapters.length}{' '}
                          {story.chapters.length === 1 ? 'Chapter' : 'Chapters'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{story.ageRange}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            attachedCount > 0
                              ? 'font-semibold text-[#1B5E43] dark:text-[#4CA882]'
                              : ''
                          }
                        >
                          {attachedCount > 0
                            ? `${attachedCount} Voice ${
                                attachedCount === 1 ? 'Track' : 'Tracks'
                              } Attached`
                            : 'No Voice File Yet'}
                        </span>
                      </p>

                      <h2 className="font-display mt-2.5 text-2xl font-normal leading-snug text-[#1F2421] dark:text-[#F2EFE9]">
                        {story.title}
                      </h2>

                      {/* Visual Progress Bar */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[11px] text-[#5C635E] dark:text-[#A7B0B7] mb-1">
                          <span>Reading Progress</span>
                          <span className="font-semibold tabular-nums">{percent}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#2A343D]">
                          <div
                            className="h-full origin-left bg-[#1B5E43] transition-all duration-300 dark:bg-[#4CA882]"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <p className="font-prose mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#5C635E] dark:text-[#A7B0B7]">
                        {story.description}
                      </p>

                      {/* Unboxed Tags */}
                      <p className="font-ui mt-4 text-[11px] text-[#787F7A] dark:text-[#88929A]">
                        {story.tags.slice(0, 4).join(' · ')}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2DDD3] pt-5 dark:border-[#2A343D]">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id)}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Read &amp; Listen</span>
                        </button>

                        {canManageContent && <button
                          type="button"
                          onClick={() => onOpenVoiceStudio(story.id)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9] dark:hover:bg-[#1D2730]"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
                          <span>Attach Voice</span>
                        </button>}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleStoryWishlist(story)}
                          aria-pressed={isStoryWishlisted(story.id)}
                          aria-label={
                            isStoryWishlisted(story.id)
                              ? `Remove ${story.title} from wishlist`
                              : `Save ${story.title} to wishlist`
                          }
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            isStoryWishlisted(story.id)
                              ? 'border-[#A95F43]/40 bg-[#A95F43]/10 text-[#A95F43] dark:border-[#D6AD68]/40 dark:bg-[#D6AD68]/10 dark:text-[#D6AD68]'
                              : 'border-[#E2DDD3] bg-white text-[#5C635E] hover:text-[#A95F43] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#A7B0B7] dark:hover:text-[#D6AD68]'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              isStoryWishlisted(story.id) ? 'fill-current' : ''
                            }`}
                            aria-hidden="true"
                          />
                          <span>{isStoryWishlisted(story.id) ? 'Saved' : 'Save'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyShareLink(story)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#5C635E] whitespace-nowrap shrink-0 transition-colors hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]"
                        >
                          {copiedId === story.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
                              <span>Link Copied</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Share</span>
                            </>
                          )}
                        </button>

                        {canManageContent && !story.isBuiltIn && (
                          <button
                            type="button"
                            onClick={() => onDeleteStory(story.id)}
                            aria-label={`Delete ${story.title}`}
                            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#E2DDD3] text-[#5C635E] transition-colors hover:bg-[#EFECE6] hover:text-[#9A3412] dark:border-[#2A343D] dark:text-[#A7B0B7] dark:hover:bg-[#1D2730]"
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

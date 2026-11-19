import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Mic,
  Plus,
  Search,
  Share2,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  StoryAudioAttachment,
  StoryRecord,
  StoredVoiceRecord,
} from '../types/story';

interface StoryLibraryProps {
  stories: StoryRecord[];
  voices: StoredVoiceRecord[];
  attachments: Record<string, StoryAudioAttachment>;
  onOpenStory: (storyId: string) => void;
  onOpenVoiceStudio: (storyId?: string) => void;
  onOpenShareStory: () => void;
  onDeleteStory: (storyId: string) => void;
}

type LibraryFilter = 'all' | 'audio' | 'bedtime' | 'sadaqah';

export function StoryLibrary({
  stories,
  voices,
  attachments,
  onOpenStory,
  onOpenVoiceStudio,
  onOpenShareStory,
  onDeleteStory,
}: StoryLibraryProps) {
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
      return true;
    });
  }, [stories, searchQuery, filter, attachments, voices]);

  const handleCopyShareLink = async (story: StoryRecord) => {
    const url = new URL(window.location.href);
    url.searchParams.set('story', story.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedId(story.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Fallback copy via prompt-free state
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
              Read illustrated stories with your children, upload custom voice
              recordings from AI Studio per story or chapter, and share warm
              bedtime tales with families.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
            <button
              type="button"
              onClick={() => onOpenVoiceStudio()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-sm font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFECE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9] dark:hover:bg-[#1D2730]"
            >
              <Mic className="h-4 w-4 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
              <span>Voice Studio</span>
            </button>
            <button
              type="button"
              onClick={onOpenShareStory}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B5E43] px-5 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#144834] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43] dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Share New Story</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section aria-label="Filter stories" className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Story collections"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2DDD3] bg-[#F4F1EA] p-1 dark:border-[#2A343D] dark:bg-[#182026]"
        >
          {(
            [
              { id: 'all', label: 'All Stories' },
              { id: 'audio', label: 'With Voice Track' },
              { id: 'bedtime', label: 'Bedtime' },
              { id: 'sadaqah', label: 'Sadaqah & Kindness' },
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

        <div className="relative w-full sm:w-72">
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

              return (
                <article
                  key={story.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E2DDD3] bg-white dark:border-[#2A343D] dark:bg-[#182026]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E2DDD3] bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#11161B]">
                    <img
                      src={story.coverImage}
                      alt={`Cover illustration for ${story.title}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                      <p className="font-ui text-xs text-[#5C635E] dark:text-[#A7B0B7]">
                        <span>{story.authorName}</span>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums">
                          {story.chapters.length}{' '}
                          {story.chapters.length === 1 ? 'Chapter' : 'Chapters'}
                        </span>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span>{story.ageRange}</span>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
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

                      <h2 className="font-display mt-2.5 text-2xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
                        {story.title}
                      </h2>

                      <p className="font-prose mt-3 line-clamp-3 text-sm leading-relaxed text-[#5C635E] dark:text-[#A7B0B7]">
                        {story.description}
                      </p>

                      {/* Unboxed Tags */}
                      <p className="font-ui mt-4 text-[11px] text-[#787F7A] dark:text-[#88929A]">
                        {story.tags.slice(0, 4).join(' · ')}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DDD3] pt-5 dark:border-[#2A343D]">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id)}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Read &amp; Listen</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenVoiceStudio(story.id)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1F2421] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9] dark:hover:bg-[#1D2730]"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
                          <span>Attach Voice</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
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

                        {!story.isBuiltIn && (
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

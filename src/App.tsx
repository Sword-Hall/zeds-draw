/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Plus, ShieldCheck, BookOpenText } from 'lucide-react';
import { BUILT_IN_STORIES } from '@/data/storyData';
import {
  AppView,
  CommunityWisdomItem,
  StoryAudioAttachment,
  StoryRecord,
  StoredVoiceRecord,
} from '@/types/story';
import { useStoryNarration } from '@/hooks/useStoryNarration';
import { useAmbientSound } from '@/hooks/useAmbientSound';
import { StoryLibrary } from '@/components/StoryLibrary';
import { StoryReader } from '@/components/StoryReader';
import { VoiceStudio } from '@/components/VoiceStudio';
import { ShareStoryStudio } from '@/components/ShareStoryStudio';
import { KindnessGarden } from '@/components/KindnessGarden';
import { FamilyGuide } from '@/components/FamilyGuide';
import { AuthBar } from '@/components/AuthBar';
import { ControlPanel } from '@/components/ControlPanel';
import { WisdomArchive } from '@/components/WisdomArchive';
import { getAuthHeaders } from '@/utils/firebase';


export default function App() {
  const [activeView, setActiveView] = useState<AppView>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('story')) return 'reader';
    } catch {
      // ignore
    }
    return 'library';
  });

  const [customStories, setCustomStories] = useState<StoryRecord[]>([]);
  const [savedVoices, setSavedVoices] = useState<StoredVoiceRecord[]>([]);
  const [attachments, setAttachments] = useState<
    Record<string, StoryAudioAttachment>
  >({});
  const [authUser, setAuthUser] = useState<import('firebase/auth').User | null>(null);
  const [canPublishStories, setCanPublishStories] = useState(false);
  const [canManageContent, setCanManageContent] = useState(false);
  const [communityWisdom, setCommunityWisdom] = useState<CommunityWisdomItem[]>([]);
  const [pinnedHadithId, setPinnedHadithId] = useState('every-good-deed');

  const [activeStoryId, setActiveStoryId] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('story') || BUILT_IN_STORIES[0].id;
    } catch {
      return BUILT_IN_STORIES[0].id;
    }
  });
  const [voiceTargetStoryId, setVoiceTargetStoryId] = useState<
    string | undefined
  >(undefined);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('zayd_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('zayd_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  const fetchServerData = useCallback(async () => {
    try {
      const [storiesRes, voicesRes, attachRes, wisdomRes] = await Promise.all([
        fetch('/api/stories'),
        fetch('/api/voices'),
        fetch('/api/attachments'),
        fetch('/api/wisdom'),
      ]);

      if (storiesRes.ok) {
        const s = (await storiesRes.json()) as { stories?: StoryRecord[] };
        setCustomStories(s.stories ?? []);
      }
      if (voicesRes.ok) {
        const v = (await voicesRes.json()) as {
          savedVoices?: StoredVoiceRecord[];
        };
        setSavedVoices(v.savedVoices ?? []);
      }
      if (attachRes.ok) {
        const a = (await attachRes.json()) as {
          attachments?: Record<string, StoryAudioAttachment>;
        };
        setAttachments(a.attachments ?? {});
      }
      if (wisdomRes.ok) {
        const wisdom = (await wisdomRes.json()) as {
          items?: CommunityWisdomItem[];
          pinnedHadithId?: string;
        };
        setCommunityWisdom(wisdom.items ?? []);
        setPinnedHadithId(wisdom.pinnedHadithId || 'every-good-deed');
      }
    } catch {
      // Keep built-in stories accessible even during transient network issues
    }
  }, []);

  useEffect(() => {
    fetchServerData();
  }, [fetchServerData]);

  useEffect(() => {
    let cancelled = false;
    if (!authUser) {
      setCanPublishStories(false);
      setCanManageContent(false);
      return;
    }
    getAuthHeaders()
      .then((headers) => fetch('/api/access', { headers }))
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not verify account permissions.');
        return response.json() as Promise<{ canPublishStories?: boolean; canManageContent?: boolean }>;
      })
      .then((access) => {
        if (!cancelled) {
          setCanPublishStories(Boolean(access.canPublishStories));
          setCanManageContent(Boolean(access.canManageContent));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCanPublishStories(false);
          setCanManageContent(false);
        }
      });
    return () => { cancelled = true; };
  }, [authUser]);

  const allStories: StoryRecord[] = [...customStories, ...BUILT_IN_STORIES];
  const activeStory =
    allStories.find((s) => s.id === activeStoryId) ?? BUILT_IN_STORIES[0];

  const narration = useStoryNarration({
    chapters: activeStory.chapters,
    activeChapterIndex,
    onChapterChange: setActiveChapterIndex,
  });

  const { isAmbientOn, toggleAmbient } = useAmbientSound();

  const navigateToView = (view: AppView) => {
    if (view === 'share' && !canPublishStories) {
      setActiveView('library');
      return;
    }
    if ((view === 'voices' || view === 'control') && !canManageContent) {
      setActiveView('library');
      return;
    }
    narration.stop();
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStory = (storyId: string) => {
    narration.stop();
    setActiveStoryId(storyId);
    setActiveChapterIndex(0);
    setActiveView('reader');
    const url = new URL(window.location.href);
    url.searchParams.set('story', storyId);
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVoiceStudio = (storyId?: string) => {
    if (!canManageContent) {
      setActiveView('library');
      return;
    }
    narration.stop();
    setVoiceTargetStoryId(storyId ?? activeStoryId);
    setActiveView('voices');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteStory = async (storyId: string) => {
    const authHeaders = await getAuthHeaders();
    await fetch(`/api/stories/${storyId}`, {
      method: 'DELETE',
      headers: { ...authHeaders },
    });
    await fetchServerData();
    if (activeStoryId === storyId) {
      setActiveStoryId(BUILT_IN_STORIES[0].id);
    }
  };

  useEffect(() => {
    if (!canPublishStories && activeView === 'share') setActiveView('library');
    if (!canManageContent && ['voices', 'control'].includes(activeView)) setActiveView('library');
  }, [canPublishStories, canManageContent, activeView]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1F2421] transition-colors duration-200 dark:bg-[#11161B] dark:text-[#F2EFE9]">
      {/* Top Navigation Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E2DDD3] bg-[#FAF9F6]/95 backdrop-blur-sm dark:border-[#2A343D] dark:bg-[#11161B]/95">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => navigateToView('library')}
            className="font-display text-left text-lg font-semibold tracking-tight text-[#1F2421] whitespace-nowrap shrink-0 sm:text-xl dark:text-[#F2EFE9]"
          >
            Zayd’s Storyhouse
          </button>

          {/* Zone 2: Navigation links */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-5 md:flex"
          >
            <button
              type="button"
              onClick={() => navigateToView('library')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'library'
                  ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => navigateToView('reader')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'reader'
                  ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Read Story
            </button>
            {canManageContent && <button
              type="button"
              onClick={() => handleOpenVoiceStudio()}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'voices'
                  ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Voice Studio
            </button>}
            <button
              type="button"
              onClick={() => navigateToView('kindness')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'kindness'
                  ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Kindness Tree
            </button>
            <button
              type="button"
              onClick={() => navigateToView('wisdom')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 flex items-center gap-1 ${
                activeView === 'wisdom'
                  ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                  : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
              }`}
            >
              <BookOpenText className="h-3.5 w-3.5" />
              <span>Ayats &amp; Hadiths</span>
            </button>
            {canManageContent && (
              <button
                type="button"
                onClick={() => navigateToView('control')}
                className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 flex items-center gap-1 ${
                  activeView === 'control'
                    ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                    : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Control Panel</span>
              </button>
            )}
          </nav>

          {/* Zone 3: 1 primary CTA & AuthBar */}
          <div className="flex items-center gap-3 shrink-0">
            <AuthBar onAuthChange={(u) => setAuthUser(u)} />
            {canPublishStories && <button
              type="button"
              onClick={() => navigateToView('share')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#144834] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43] dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share Story</span>
            </button>}
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className={"grid " + (canManageContent ? "grid-cols-5" : "grid-cols-4") + " border-t border-[#E2DDD3]/70 px-2 py-2 md:hidden dark:border-[#2A343D]/70"}
        >
          <button
            type="button"
            onClick={() => navigateToView('library')}
            className={`font-ui min-h-[34px] rounded-md text-center text-xs font-medium transition-colors ${
              activeView === 'library'
                ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                : 'text-[#5C635E] dark:text-[#A7B0B7]'
            }`}
          >
            Library
          </button>
          <button
            type="button"
            onClick={() => navigateToView('reader')}
            className={`font-ui min-h-[34px] rounded-md text-center text-xs font-medium transition-colors ${
              activeView === 'reader'
                ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                : 'text-[#5C635E] dark:text-[#A7B0B7]'
            }`}
          >
            Read
          </button>
          {canManageContent && (
            <button
            type="button"
            onClick={() => handleOpenVoiceStudio()}
            className={`font-ui min-h-[34px] rounded-md text-center text-xs font-medium transition-colors ${
              activeView === 'voices'
                ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                : 'text-[#5C635E] dark:text-[#A7B0B7]'
            }`}
          >
            Voices
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateToView('kindness')}
            className={`font-ui min-h-[34px] rounded-md text-center text-xs font-medium transition-colors ${
              activeView === 'kindness'
                ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                : 'text-[#5C635E] dark:text-[#A7B0B7]'
            }`}
          >
            Kindness
          </button>
          <button
            type="button"
            onClick={() => navigateToView('wisdom')}
            className={`font-ui min-h-[34px] rounded-md text-center text-xs font-medium transition-colors ${
              activeView === 'wisdom'
                ? 'text-[#1B5E43] underline underline-offset-4 dark:text-[#4CA882]'
                : 'text-[#5C635E] dark:text-[#A7B0B7]'
            }`}
          >
            Wisdom
          </button>
        </nav>
      </header>

      <main id="top">
        {activeView === 'library' && (
          <StoryLibrary
            stories={allStories}
            voices={savedVoices}
            attachments={attachments}
            onOpenStory={handleOpenStory}
            onOpenVoiceStudio={handleOpenVoiceStudio}
            onOpenShareStory={() => navigateToView('share')}
            canManageContent={canManageContent}
            canPublishStories={canPublishStories}
            onDeleteStory={handleDeleteStory}
          />
        )}

        {activeView === 'reader' && (
          <>
            <StoryReader
              story={activeStory}
              stories={allStories}
              onSelectStory={handleOpenStory}
              activeChapterIndex={activeChapterIndex}
              onChapterChange={setActiveChapterIndex}
              isDark={isDark}
              onToggleDark={() => setIsDark((prev) => !prev)}
              isAmbientOn={isAmbientOn}
              onToggleAmbient={toggleAmbient}
              savedVoices={savedVoices}
              attachment={attachments[activeStory.id]}
              attachments={attachments}
              onOpenVoiceStudio={handleOpenVoiceStudio}
              canManageContent={canManageContent}
              onBackToLibrary={() => navigateToView('library')}
              narration={narration}
            />
            {activeStory.id === 'zayd-little-seed' && (
              <>
                <KindnessGarden
                  communityWisdom={communityWisdom}
                  pinnedHadithId={pinnedHadithId}
                  isAuthorizedAdmin={canManageContent}
                  onRefreshWisdom={fetchServerData}
                  onPinnedChange={setPinnedHadithId}
                />
                <FamilyGuide />
              </>
            )}
          </>
        )}

        {activeView === 'voices' && canManageContent && (
          <VoiceStudio
            stories={allStories}
            initialStoryId={voiceTargetStoryId ?? activeStoryId}
            savedVoices={savedVoices}
            attachments={attachments}
            onRefreshData={fetchServerData}
            onOpenStory={handleOpenStory}
            onBackToLibrary={() => navigateToView('library')}
          />
        )}

        {activeView === 'share' && canPublishStories && (
          <ShareStoryStudio
            savedVoices={savedVoices}
            onPublished={async (newStoryId) => {
              await fetchServerData();
              handleOpenStory(newStoryId);
            }}
            onCancel={() => navigateToView('library')}
          />
        )}

        {activeView === 'kindness' && (
          <>
            <KindnessGarden
                  communityWisdom={communityWisdom}
                  pinnedHadithId={pinnedHadithId}
                  isAuthorizedAdmin={canManageContent}
                  onRefreshWisdom={fetchServerData}
                  onPinnedChange={setPinnedHadithId}
                />
            <FamilyGuide />
          </>
        )}

        {activeView === 'wisdom' && (
          <WisdomArchive
            onBackToLibrary={() => navigateToView('library')}
            onNavigateKindness={() => navigateToView('kindness')}
          />
        )}

        {activeView === 'control' && (
          <ControlPanel
            customStories={customStories}
            onRefreshData={fetchServerData}
            onBackToLibrary={() => navigateToView('library')}
          />
        )}
      </main>

      <footer className="border-t border-[#E2DDD3] bg-[#FAF9F6] py-8 dark:border-[#2A343D] dark:bg-[#11161B]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#5C635E] sm:px-6 lg:px-8 dark:text-[#A7B0B7]">
          <p className="font-prose italic">
            “Even a tiny act of kindness is like planting a seed.”
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigateToView('library')}
              className="font-ui font-medium text-[#1F2421] hover:underline hover:underline-offset-4 dark:text-[#F2EFE9]"
            >
              Story Library
            </button>
            <button
              type="button"
              onClick={() => navigateToView('wisdom')}
              className="font-ui font-medium text-[#1F2421] hover:underline hover:underline-offset-4 dark:text-[#F2EFE9]"
            >
              Ayats &amp; Hadiths
            </button>
            {canManageContent && <button
              type="button"
              onClick={() => handleOpenVoiceStudio()}
              className="font-ui font-medium text-[#1F2421] hover:underline hover:underline-offset-4 dark:text-[#F2EFE9]"
            >
              Voice Studio
            </button>}
            {canManageContent && (
              <button
                type="button"
                onClick={() => navigateToView('control')}
                className="font-ui font-medium text-[#1F2421] hover:underline hover:underline-offset-4 dark:text-[#F2EFE9] flex items-center gap-1"
              >
                <ShieldCheck className="h-3 w-3" />
                <span>Control Panel</span>
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { BUILT_IN_STORIES } from '@/data/storyData';
import {
  AppLocale,
  AppView,
  CartItem,
  CommunityWisdomItem,
  KolponaProduct,
  ProductDepartment,
  StoryAudioAttachment,
  StoryRecord,
  StoredVoiceRecord,
} from '@/types/story';
import { useStoryNarration } from '@/hooks/useStoryNarration';
import { useAmbientSound } from '@/hooks/useAmbientSound';
import { KolponaHome } from '@/components/KolponaHome';
import { KolponaShop } from '@/components/KolponaShop';
import { KolponaCustomOrder } from '@/components/KolponaCustomOrder';
import { KolponaStudio } from '@/components/KolponaStudio';
import { KolponaCartDrawer } from '@/components/KolponaCartDrawer';
import { StoryLibrary } from '@/components/StoryLibrary';
import { StoryReader } from '@/components/StoryReader';
import { VoiceStudio } from '@/components/VoiceStudio';
import { ShareStoryStudio } from '@/components/ShareStoryStudio';
import { KindnessGarden } from '@/components/KindnessGarden';
import { FamilyGuide } from '@/components/FamilyGuide';
import { ControlPanel } from '@/components/ControlPanel';
import { WisdomArchive } from '@/components/WisdomArchive';
import { AuthBar } from '@/components/AuthBar';
import { getAuthHeaders } from '@/utils/firebase';

export default function App() {
  const [locale, setLocale] = useState<AppLocale>(() => {
    try {
      const saved = localStorage.getItem('kolpona_locale');
      if (saved === 'bn' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [activeView, setActiveView] = useState<AppView>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('story')) return 'reader';
    } catch {
      // ignore
    }
    return 'home';
  });

  const [shopDepartment, setShopDepartment] = useState<ProductDepartment | 'all'>('all');
  const [customOrderPreset, setCustomOrderPreset] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('kolpona_bag_v1');
      if (raw) return JSON.parse(raw) as CartItem[];
    } catch {
      // ignore
    }
    return [];
  });

  const [customStories, setCustomStories] = useState<StoryRecord[]>([]);
  const [savedVoices, setSavedVoices] = useState<StoredVoiceRecord[]>([]);
  const [attachments, setAttachments] = useState<Record<string, StoryAudioAttachment>>({});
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
  const [voiceTargetStoryId, setVoiceTargetStoryId] = useState<string | undefined>(undefined);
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

  useEffect(() => {
    try {
      localStorage.setItem('kolpona_locale', locale);
    } catch {
      // ignore
    }
  }, [locale]);

  useEffect(() => {
    try {
      localStorage.setItem('kolpona_bag_v1', JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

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
        const v = (await voicesRes.json()) as { savedVoices?: StoredVoiceRecord[] };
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
      // Keep built-in content accessible even during transient network issues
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
        return response.json() as Promise<{
          canPublishStories?: boolean;
          canManageContent?: boolean;
        }>;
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
    return () => {
      cancelled = true;
    };
  }, [authUser]);

  const allStories: StoryRecord[] = [...customStories, ...BUILT_IN_STORIES];
  const activeStory = allStories.find((s) => s.id === activeStoryId) ?? BUILT_IN_STORIES[0];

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

  const handleAddToCart = (
    product: KolponaProduct,
    selectedOption: string,
    personalizationNote: string
  ) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.selectedOption === selectedOption &&
          item.personalizationNote === personalizationNote
      );
      if (existingIndex >= 0) {
        return prev.map((item, i) =>
          i === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: 1,
          selectedOption,
          personalizationNote,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  useEffect(() => {
    if (!canPublishStories && activeView === 'share') setActiveView('library');
    if (!canManageContent && ['voices', 'control'].includes(activeView)) setActiveView('library');
  }, [canPublishStories, canManageContent, activeView]);

  const isBn = locale === 'bn';
  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const isStorySection = ['library', 'reader', 'voices', 'share', 'kindness', 'wisdom'].includes(
    activeView
  );

  return (
    <div className="min-h-screen bg-[#F4EBDD] text-[#49372D] transition-colors duration-200 dark:bg-[#1B1512] dark:text-[#F4EBDD]">
      {/* Top Navigation Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 border-b border-[#DDD0BC] bg-[#F4EBDD]/95 backdrop-blur-sm dark:border-[#3B2E26] dark:bg-[#1B1512]/95">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => navigateToView('home')}
            className="font-display text-left text-lg font-semibold tracking-tight text-[#2C1F18] whitespace-nowrap shrink-0 sm:text-xl dark:text-[#F4EBDD]"
          >
            কল্পনা · Kolpona
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            <button
              type="button"
              onClick={() => navigateToView('home')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'home'
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? 'নীড়' : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShopDepartment('all');
                navigateToView('shop');
              }}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'shop'
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? 'শপ' : 'Shop'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('library')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                isStorySection
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? 'গল্পঘর' : 'Stories'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('custom')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'custom'
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? 'কাস্টম অর্ডার' : 'Custom Orders'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('studio')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'studio' || activeView === 'control'
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? 'আমাদের স্টুডিও' : 'Our Studio'}
            </button>
          </nav>

          {/* Zone 3: 1 primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#A95F43] px-4 py-2 text-xs font-medium text-[#FFFDF9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#8E4C34]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {isBn ? `ব্যাগ (${totalBagCount})` : `Bag (${totalBagCount})`}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <nav
          aria-label="Mobile navigation"
          className="grid grid-cols-5 border-t border-[#DDD0BC]/70 px-2 py-1.5 md:hidden dark:border-[#3B2E26]/70"
        >
          {(
            [
              { id: 'home', en: 'Home', bn: 'নীড়' },
              { id: 'shop', en: 'Shop', bn: 'শপ' },
              { id: 'library', en: 'Stories', bn: 'গল্প' },
              { id: 'custom', en: 'Custom', bn: 'কাস্টম' },
              { id: 'studio', en: 'Studio', bn: 'স্টুডিও' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateToView(tab.id)}
              className={`font-ui min-h-[34px] rounded-md text-center text-xs font-medium transition-colors ${
                activeView === tab.id || (tab.id === 'library' && isStorySection)
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
              }`}
            >
              {isBn ? tab.bn : tab.en}
            </button>
          ))}
        </nav>
      </header>

      {/* Quiet Utility Strip below header: Language Switcher + Story Sub-tools */}
      <div className="border-b border-[#DDD0BC]/60 bg-[#FAF5EC]/70 dark:border-[#3B2E26]/60 dark:bg-[#251D18]/60">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {isStorySection ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateToView('library')}
                  className={`font-medium hover:underline ${
                    activeView === 'library'
                      ? 'text-[#A95F43] dark:text-[#D6AD68]'
                      : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
                  }`}
                >
                  {isBn ? 'গল্পের লাইব্রেরি' : 'Story Library'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('reader')}
                  className={`font-medium hover:underline ${
                    activeView === 'reader'
                      ? 'text-[#A95F43] dark:text-[#D6AD68]'
                      : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
                  }`}
                >
                  {isBn ? 'গল্প পড়ুন' : 'Story Reader'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('kindness')}
                  className={`font-medium hover:underline ${
                    activeView === 'kindness'
                      ? 'text-[#A95F43] dark:text-[#D6AD68]'
                      : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
                  }`}
                >
                  {isBn ? 'দয়ার বাগান' : 'Kindness Tree'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('wisdom')}
                  className={`font-medium hover:underline ${
                    activeView === 'wisdom'
                      ? 'text-[#A95F43] dark:text-[#D6AD68]'
                      : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
                  }`}
                >
                  {isBn ? 'আয়াত ও হাদিস' : 'Ayats & Hadiths'}
                </button>
                {canManageContent && (
                  <button
                    type="button"
                    onClick={() => handleOpenVoiceStudio()}
                    className={`font-medium hover:underline ${
                      activeView === 'voices'
                        ? 'text-[#A95F43] dark:text-[#D6AD68]'
                        : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
                    }`}
                  >
                    Voice Studio
                  </button>
                )}
              </>
            ) : (
              <span className="text-[#6E5A4F] dark:text-[#B9A795]">
                {isBn
                  ? 'ভাবনা থেকে সৃষ্টি · বাংলাদেশ ও আন্তর্জাতিক অর্ডার'
                  : 'From imagination to creation · Handmade in Bangladesh'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isStorySection && <AuthBar onAuthChange={(u) => setAuthUser(u)} />}

            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex items-center rounded-md border border-[#DDD0BC] bg-[#FFFDF9] p-0.5 dark:border-[#3B2E26] dark:bg-[#1B1512]"
            >
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  locale === 'en'
                    ? 'bg-[#A95F43] text-[#FFFDF9]'
                    : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale('bn')}
                className={`font-bengali rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  locale === 'bn'
                    ? 'bg-[#A95F43] text-[#FFFDF9]'
                    : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
                }`}
              >
                বাংলা
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#DDD0BC] bg-[#FFFDF9] text-[#49372D] hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>

      <main id="top">
        {activeView === 'home' && (
          <KolponaHome
            locale={locale}
            onSelectDepartment={(dept) => {
              setShopDepartment(dept);
              navigateToView('shop');
            }}
            onSelectProduct={() => {
              setShopDepartment('all');
              navigateToView('shop');
            }}
            onOpenCustomOrder={() => navigateToView('custom')}
            onOpenStories={() => navigateToView('library')}
          />
        )}

        {activeView === 'shop' && (
          <KolponaShop
            locale={locale}
            initialDepartment={shopDepartment}
            onAddToCart={handleAddToCart}
            onOpenCustomOrder={(preset) => {
              setCustomOrderPreset(preset || '');
              navigateToView('custom');
            }}
            onOpenStory={handleOpenStory}
          />
        )}

        {activeView === 'custom' && (
          <KolponaCustomOrder
            locale={locale}
            initialTheme={customOrderPreset}
            onBackToShop={() => navigateToView('shop')}
          />
        )}

        {activeView === 'studio' && (
          <KolponaStudio
            locale={locale}
            onAuthChange={(u) => setAuthUser(u)}
            canPublishStories={canPublishStories}
            canManageContent={canManageContent}
            onNavigate={navigateToView}
          />
        )}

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

      <KolponaCartDrawer
        isOpen={isCartOpen}
        locale={locale}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={(idx) =>
          setCartItems((prev) => prev.filter((_, i) => i !== idx))
        }
        onClearCart={() => setCartItems([])}
      />

      <footer className="border-t border-[#DDD0BC] bg-[#FAF5EC] py-8 dark:border-[#3B2E26] dark:bg-[#251D18]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#6E5A4F] sm:px-6 lg:px-8 dark:text-[#B9A795]">
          <p className="font-prose">
            {isBn
              ? 'কল্পনা (Kolpona) · সোর্ড হল-এর একটি সৃজনশীল উদ্যোগ · kolpona.swordhall.tech'
              : 'কল্পনা · Kolpona — An independent creative venture by Sword Hall · kolpona.swordhall.tech'}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigateToView('shop')}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'শপ' : 'Shop'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('library')}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'গল্পঘর' : 'Storyhouse'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('custom')}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'কাস্টম অর্ডার' : 'Custom Orders'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('studio')}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'আমাদের স্টুডিও' : 'Our Studio'}
            </button>
            {canManageContent && (
              <button
                type="button"
                onClick={() => navigateToView('control')}
                className="font-ui font-medium text-[#A95F43] hover:underline hover:underline-offset-4 dark:text-[#D6AD68]"
              >
                {isBn ? 'কন্ট্রোল প্যানেল' : 'Control Panel'}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

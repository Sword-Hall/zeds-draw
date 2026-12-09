/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ErrorInfo, ReactNode, useCallback, useEffect, useState } from 'react';
import { Heart, Moon, ShoppingBag, Sun } from 'lucide-react';
import { BUILT_IN_STORIES } from '@/data/storyData';
import {
  AppLocale,
  AppView,
  CartItem,
  CommunityWisdomItem,
  KolponaProduct,
  OrderEntryType,
  ProductDepartment,
  StoryAudioAttachment,
  StoryRecord,
  StoredVoiceRecord,
  WishlistItem,
} from '@/types/story';
import { useStoryNarration } from '@/hooks/useStoryNarration';
import { useAmbientSound } from '@/hooks/useAmbientSound';
import { KolponaHome } from '@/components/KolponaHome';
import { KolponaShop } from '@/components/KolponaShop';
import { KolponaCustomOrder } from '@/components/KolponaCustomOrder';
import { KolponaStudio } from '@/components/KolponaStudio';
import { KolponaContact } from '@/components/KolponaContact';
import { KolponaCartDrawer } from '@/components/KolponaCartDrawer';
import { KolponaWishlist } from '@/components/KolponaWishlist';
import { StoryLibrary } from '@/components/StoryLibrary';
import { StoryReader } from '@/components/StoryReader';
import { VoiceStudio } from '@/components/VoiceStudio';
import { ShareStoryStudio } from '@/components/ShareStoryStudio';
import { KindnessGarden } from '@/components/KindnessGarden';
import { FamilyGuide } from '@/components/FamilyGuide';
import { ControlPanel } from '@/components/ControlPanel';
import { WisdomArchive } from '@/components/WisdomArchive';
import { AuthBar } from '@/components/AuthBar';
import {
  auth,
  getAuthHeaders,
  onAuthStateChanged,
  testFirestoreConnection,
} from '@/utils/firebase';
import {
  buildWishlistKey,
  clearCloudWishlist,
  fetchCloudWishlist,
  loadLocalWishlist,
  MAX_WISHLIST_ITEMS,
  removeCloudWishlistItem,
  sanitizeWishlistItem,
  saveCloudWishlistItem,
  saveLocalWishlist,
} from '@/utils/wishlist';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4EBDD] p-6 text-[#2C1F18] dark:bg-[#1B1512] dark:text-[#F4EBDD]">
          <div className="max-w-md rounded-2xl border border-[#DDD0BC] bg-[#FAF5EC] p-8 text-center dark:border-[#3B2E26] dark:bg-[#251D18]">
            <h1 className="font-display text-2xl">Something needed a pause</h1>
            <p className="mt-2 text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
              We hit an unexpected issue while syncing your studio data.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#A95F43] px-5 py-2 text-xs font-medium text-[#FFFDF9]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ParsedRoute {
  view: AppView;
  department: ProductDepartment | 'all';
  orderMode: OrderEntryType;
  storyId?: string;
}

function parseLocationState(): ParsedRoute {
  try {
    const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
    const params = new URLSearchParams(window.location.search);
    const storyParam = params.get('story');
    if (storyParam) {
      return {
        view: 'reader',
        department: 'all',
        orderMode: 'product',
        storyId: storyParam,
      };
    }

    switch (pathname) {
      case '/shop':
        return { view: 'shop', department: 'all', orderMode: 'product' };
      case '/stories':
        return { view: 'shop', department: 'stories', orderMode: 'product' };
      case '/bamboo':
        return { view: 'shop', department: 'bamboo', orderMode: 'product' };
      case '/woodcraft':
        return { view: 'shop', department: 'woodcraft', orderMode: 'product' };
      case '/gifts':
        return { view: 'shop', department: 'gifts', orderMode: 'product' };
      case '/order':
        return { view: 'order', department: 'gifts', orderMode: 'product' };
      case '/custom':
        return { view: 'custom', department: 'gifts', orderMode: 'custom' };
      case '/about':
        return { view: 'studio', department: 'all', orderMode: 'product' };
      case '/contact':
        return { view: 'contact', department: 'all', orderMode: 'product' };
      case '/wishlist':
        return { view: 'wishlist', department: 'all', orderMode: 'product' };
      case '/storyhouse':
        return { view: 'library', department: 'all', orderMode: 'product' };
      case '/kindness':
        return { view: 'kindness', department: 'all', orderMode: 'product' };
      case '/wisdom':
        return { view: 'wisdom', department: 'all', orderMode: 'product' };
      case '/admin':
        return { view: 'control', department: 'all', orderMode: 'product' };
      default:
        return { view: 'home', department: 'all', orderMode: 'product' };
    }
  } catch {
    return { view: 'home', department: 'all', orderMode: 'product' };
  }
}

function buildPathForView(
  view: AppView,
  department: ProductDepartment | 'all' = 'all',
  storyId?: string
): string {
  if (view === 'reader' && storyId) {
    return `/storyhouse?story=${encodeURIComponent(storyId)}`;
  }
  if (view === 'shop') {
    if (department === 'stories') return '/stories';
    if (department === 'bamboo') return '/bamboo';
    if (department === 'woodcraft') return '/woodcraft';
    if (department === 'gifts') return '/gifts';
    return '/shop';
  }
  switch (view) {
    case 'home':
      return '/';
    case 'order':
      return '/order';
    case 'custom':
      return '/custom';
    case 'studio':
      return '/about';
    case 'contact':
      return '/contact';
    case 'wishlist':
      return '/wishlist';
    case 'library':
      return '/storyhouse';
    case 'kindness':
      return '/kindness';
    case 'wisdom':
      return '/wisdom';
    case 'control':
      return '/admin';
    default:
      return '/';
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <KolponaAppContent />
    </AppErrorBoundary>
  );
}

function KolponaAppContent() {
  const initialRoute = parseLocationState();

  const [locale, setLocale] = useState<AppLocale>(() => {
    try {
      const saved = localStorage.getItem('kolpona_locale');
      if (saved === 'bn' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [shopDepartment, setShopDepartment] = useState<ProductDepartment | 'all'>(
    initialRoute.department
  );
  const [orderPortalMode, setOrderPortalMode] = useState<OrderEntryType>(
    initialRoute.orderMode
  );
  const [orderPortalDept, setOrderPortalDept] = useState<ProductDepartment>('gifts');
  const [orderPortalProductId, setOrderPortalProductId] = useState<string>('');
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

  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>(() =>
    loadLocalWishlist()
  );
  const [isWishlistSyncing, setIsWishlistSyncing] = useState(false);

  const [customStories, setCustomStories] = useState<StoryRecord[]>([]);
  const [savedVoices, setSavedVoices] = useState<StoredVoiceRecord[]>([]);
  const [attachments, setAttachments] = useState<Record<string, StoryAudioAttachment>>({});
  const [authUser, setAuthUser] = useState<import('firebase/auth').User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [canPublishStories, setCanPublishStories] = useState(false);
  const [canManageContent, setCanManageContent] = useState(false);
  const [communityWisdom, setCommunityWisdom] = useState<CommunityWisdomItem[]>([]);
  const [pinnedHadithId, setPinnedHadithId] = useState('every-good-deed');

  const [activeStoryId, setActiveStoryId] = useState<string>(
    initialRoute.storyId || BUILT_IN_STORIES[0].id
  );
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

  useEffect(() => {
    saveLocalWishlist(wishlistItems);
  }, [wishlistItems]);

  useEffect(() => {
    void testFirestoreConnection();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setAuthUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = parseLocationState();
      setActiveView(next.view);
      setShopDepartment(next.department);
      setOrderPortalMode(next.orderMode);
      if (next.storyId) {
        setActiveStoryId(next.storyId);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!authReady || !authUser) return;
    let cancelled = false;
    setIsWishlistSyncing(true);

    fetchCloudWishlist(authUser.uid)
      .then(async (cloudItems) => {
        if (cancelled) return;
        const localItems = loadLocalWishlist();
        const mergedMap = new Map<string, WishlistItem>();
        for (const item of cloudItems) {
          mergedMap.set(item.key, item);
        }
        const localOnly: WishlistItem[] = [];
        for (const localItem of localItems) {
          if (!mergedMap.has(localItem.key) && mergedMap.size < MAX_WISHLIST_ITEMS) {
            mergedMap.set(localItem.key, localItem);
            localOnly.push(localItem);
          }
        }
        const merged = Array.from(mergedMap.values()).sort(
          (a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt)
        );
        if (!cancelled) {
          setWishlistItems(merged);
          saveLocalWishlist(merged);
        }
        for (const item of localOnly) {
          if (cancelled) break;
          await saveCloudWishlistItem(authUser.uid, item);
        }
      })
      .catch((err) => {
        console.warn('Wishlist sync warning:', err);
      })
      .finally(() => {
        if (!cancelled) setIsWishlistSyncing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, authUser]);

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

  const navigateToView = useCallback(
    (
      view: AppView,
      opts?: { department?: ProductDepartment | 'all'; orderMode?: OrderEntryType }
    ) => {
      if (view === 'share' && !canPublishStories) {
        setActiveView('library');
        window.history.pushState({}, '', '/storyhouse');
        return;
      }
      if ((view === 'voices' || view === 'control') && !canManageContent) {
        setActiveView('library');
        window.history.pushState({}, '', '/storyhouse');
        return;
      }
      narration.stop();
      const nextDept = opts?.department ?? shopDepartment;
      if (opts?.department !== undefined) {
        setShopDepartment(opts.department);
      }
      if (opts?.orderMode !== undefined) {
        setOrderPortalMode(opts.orderMode);
      } else if (view === 'order') {
        setOrderPortalMode('product');
      } else if (view === 'custom') {
        setOrderPortalMode('custom');
      }

      setActiveView(view);
      const nextPath = buildPathForView(view, nextDept);
      if (window.location.pathname + window.location.search !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [canPublishStories, canManageContent, narration, shopDepartment]
  );

  const handleOpenStory = (storyId: string) => {
    narration.stop();
    setActiveStoryId(storyId);
    setActiveChapterIndex(0);
    setActiveView('reader');
    const nextPath = buildPathForView('reader', 'all', storyId);
    window.history.pushState({}, '', nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVoiceStudio = (storyId?: string) => {
    if (!canManageContent) {
      navigateToView('library');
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

  const isProductWishlisted = useCallback(
    (productId: string) =>
      wishlistItems.some(
        (entry) => entry.kind === 'product' && entry.itemId === productId
      ),
    [wishlistItems]
  );

  const isStoryWishlisted = useCallback(
    (storyId: string) =>
      wishlistItems.some(
        (entry) => entry.kind === 'story' && entry.itemId === storyId
      ),
    [wishlistItems]
  );

  const handleToggleProductWishlist = useCallback(
    (
      product: KolponaProduct,
      selectedOption?: string,
      personalizationNote?: string
    ) => {
      const key = buildWishlistKey('product', product.id);
      const exists = wishlistItems.some((entry) => entry.key === key);

      if (exists && !selectedOption && !personalizationNote) {
        setWishlistItems((prev) => prev.filter((entry) => entry.key !== key));
        if (authUser) {
          void removeCloudWishlistItem(authUser.uid, key).catch((err) =>
            console.warn('Cloud wishlist remove warning:', err)
          );
        }
        return;
      }

      const existingItem = wishlistItems.find((entry) => entry.key === key);
      if (exists && existingItem) {
        const sameOption =
          (selectedOption || '') === (existingItem.selectedOption || '');
        const sameNote =
          (personalizationNote || '') === (existingItem.personalizationNote || '');
        if (sameOption && sameNote) {
          setWishlistItems((prev) => prev.filter((entry) => entry.key !== key));
          if (authUser) {
            void removeCloudWishlistItem(authUser.uid, key).catch((err) =>
              console.warn('Cloud wishlist remove warning:', err)
            );
          }
          return;
        }
      }

      const nextItem = sanitizeWishlistItem({
        key,
        kind: 'product',
        itemId: product.id,
        selectedOption: selectedOption || existingItem?.selectedOption,
        personalizationNote:
          personalizationNote !== undefined
            ? personalizationNote
            : existingItem?.personalizationNote,
        addedAt: existingItem?.addedAt || new Date().toISOString(),
      });

      setWishlistItems((prev) => {
        const filtered = prev.filter((entry) => entry.key !== key);
        return [nextItem, ...filtered].slice(0, MAX_WISHLIST_ITEMS);
      });

      if (authUser) {
        void saveCloudWishlistItem(authUser.uid, nextItem).catch((err) =>
          console.warn('Cloud wishlist save warning:', err)
        );
      }
    },
    [wishlistItems, authUser]
  );

  const handleToggleStoryWishlist = useCallback(
    (story: StoryRecord) => {
      const key = buildWishlistKey('story', story.id);
      const exists = wishlistItems.some((entry) => entry.key === key);
      if (exists) {
        setWishlistItems((prev) => prev.filter((entry) => entry.key !== key));
        if (authUser) {
          void removeCloudWishlistItem(authUser.uid, key).catch((err) =>
            console.warn('Cloud wishlist remove warning:', err)
          );
        }
        return;
      }

      const nextItem = sanitizeWishlistItem({
        key,
        kind: 'story',
        itemId: story.id,
        addedAt: new Date().toISOString(),
      });

      setWishlistItems((prev) => [nextItem, ...prev].slice(0, MAX_WISHLIST_ITEMS));
      if (authUser) {
        void saveCloudWishlistItem(authUser.uid, nextItem).catch((err) =>
          console.warn('Cloud wishlist save warning:', err)
        );
      }
    },
    [wishlistItems, authUser]
  );

  const handleRemoveWishlistItem = useCallback(
    (key: string) => {
      setWishlistItems((prev) => prev.filter((entry) => entry.key !== key));
      if (authUser) {
        void removeCloudWishlistItem(authUser.uid, key).catch((err) =>
          console.warn('Cloud wishlist remove warning:', err)
        );
      }
    },
    [authUser]
  );

  const handleClearWishlist = useCallback(() => {
    const keys = wishlistItems.map((item) => item.key);
    setWishlistItems([]);
    if (authUser && keys.length > 0) {
      void clearCloudWishlist(authUser.uid, keys).catch((err) =>
        console.warn('Cloud wishlist clear warning:', err)
      );
    }
  }, [wishlistItems, authUser]);

  const handleMoveAllProductsToBag = useCallback(
    (pairs: Array<{ product: KolponaProduct; item: WishlistItem }>) => {
      setCartItems((prev) => {
        const next = [...prev];
        for (const { product, item } of pairs) {
          const defaultOpt =
            locale === 'bn' ? product.optionsBn[0] : product.optionsEn[0];
          const opt = item.selectedOption || defaultOpt || 'Standard';
          const note = item.personalizationNote || '';
          const idx = next.findIndex(
            (ci) =>
              ci.productId === product.id &&
              ci.selectedOption === opt &&
              ci.personalizationNote === note
          );
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          } else {
            next.push({
              productId: product.id,
              quantity: 1,
              selectedOption: opt,
              personalizationNote: note,
            });
          }
        }
        return next;
      });
      setIsCartOpen(true);
    },
    [locale]
  );

  useEffect(() => {
    if (!canPublishStories && activeView === 'share') setActiveView('library');
    if (!canManageContent && ['voices', 'control'].includes(activeView)) setActiveView('library');
  }, [canPublishStories, canManageContent, activeView]);

  const isBn = locale === 'bn';
  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalWishlistCount = wishlistItems.length;
  const isStorySection = ['library', 'reader', 'voices', 'share', 'kindness', 'wisdom'].includes(
    activeView
  );
  const isOrderSection = activeView === 'order' || activeView === 'custom';

  const categoryQuickLinks: Array<{
    dept: ProductDepartment;
    en: string;
    bn: string;
  }> = [
    { dept: 'stories', en: 'Stories & Art', bn: 'গল্প ও ছবি' },
    { dept: 'bamboo', en: 'Bamboo', bn: 'বাঁশ' },
    { dept: 'woodcraft', en: 'Woodcraft', bn: 'কাঠ' },
    { dept: 'gifts', en: 'Custom Gifts', bn: 'কাস্টম উপহার' },
  ];

  return (
    <div className="min-h-screen bg-[#F4EBDD] text-[#49372D] transition-colors duration-200 dark:bg-[#1B1512] dark:text-[#F4EBDD]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DDD0BC] bg-[#F4EBDD]/95 backdrop-blur-sm dark:border-[#3B2E26] dark:bg-[#1B1512]/95">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigateToView('home')}
            className="font-display text-left text-lg font-semibold tracking-tight text-[#2C1F18] whitespace-nowrap shrink-0 sm:text-xl dark:text-[#F4EBDD]"
          >
            কল্পনা · Kolpona
          </button>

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
              onClick={() => navigateToView('shop', { department: 'all' })}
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
              {isBn ? 'গল্পঘর' : 'Storyhouse'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('order', { orderMode: 'product' })}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                isOrderSection
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? 'অর্ডার পোর্টাল' : 'Order Portal'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('contact')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 ${
                activeView === 'contact'
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? 'যোগাযোগ' : 'Contact'}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateToView('wishlist')}
              aria-current={activeView === 'wishlist' ? 'page' : undefined}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeView === 'wishlist'
                  ? 'border-[#A95F43] bg-[#A95F43]/10 text-[#A95F43] dark:border-[#D6AD68] dark:bg-[#D6AD68]/15 dark:text-[#D6AD68]'
                  : 'border-[#DDD0BC] bg-[#FFFDF9] text-[#49372D] hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#251D18] dark:text-[#F4EBDD]'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  totalWishlistCount > 0 ? 'fill-[#A95F43] text-[#A95F43] dark:fill-[#D6AD68] dark:text-[#D6AD68]' : ''
                }`}
                aria-hidden="true"
              />
              <span className="tabular-nums">
                {isBn
                  ? `পছন্দ (${totalWishlistCount})`
                  : `Wishlist (${totalWishlistCount})`}
              </span>
            </button>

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
              { id: 'order', en: 'Order', bn: 'অর্ডার' },
              { id: 'contact', en: 'Contact', bn: 'যোগাযোগ' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                tab.id === 'shop'
                  ? navigateToView('shop', { department: 'all' })
                  : tab.id === 'order'
                  ? navigateToView('order', { orderMode: 'product' })
                  : navigateToView(tab.id)
              }
              className={`font-ui min-h-[34px] rounded-md text-center text-xs font-medium transition-colors ${
                activeView === tab.id ||
                (tab.id === 'library' && isStorySection) ||
                (tab.id === 'order' && isOrderSection)
                  ? 'text-[#A95F43] underline underline-offset-4 dark:text-[#D6AD68]'
                  : 'text-[#5E4A3E] dark:text-[#C5B4A0]'
              }`}
            >
              {isBn ? tab.bn : tab.en}
            </button>
          ))}
        </nav>
      </header>

      {/* Quiet Utility Strip: Category Quick Routes + Story Sub-tools + Language/Theme */}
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
              <>
                {categoryQuickLinks.map((cat) => (
                  <button
                    key={cat.dept}
                    type="button"
                    onClick={() => navigateToView('shop', { department: cat.dept })}
                    className={`font-medium transition-colors hover:underline ${
                      activeView === 'shop' && shopDepartment === cat.dept
                        ? 'text-[#A95F43] dark:text-[#D6AD68]'
                        : 'text-[#6E5A4F] hover:text-[#2C1F18] dark:text-[#B9A795] dark:hover:text-[#F4EBDD]'
                    }`}
                  >
                    {isBn ? cat.bn : cat.en}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => navigateToView('custom', { orderMode: 'custom' })}
                  className={`font-medium transition-colors hover:underline ${
                    activeView === 'custom'
                      ? 'text-[#A95F43] dark:text-[#D6AD68]'
                      : 'text-[#6E5A4F] hover:text-[#2C1F18] dark:text-[#B9A795] dark:hover:text-[#F4EBDD]'
                  }`}
                >
                  {isBn ? 'কাস্টম তৈরি' : 'Custom Requests'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('studio')}
                  className={`font-medium transition-colors hover:underline ${
                    activeView === 'studio'
                      ? 'text-[#A95F43] dark:text-[#D6AD68]'
                      : 'text-[#6E5A4F] hover:text-[#2C1F18] dark:text-[#B9A795] dark:hover:text-[#F4EBDD]'
                  }`}
                >
                  {isBn ? 'আমাদের স্টুডিও' : 'About Studio'}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {(isStorySection || activeView === 'studio' || activeView === 'control') && (
              <AuthBar onAuthChange={(u) => setAuthUser(u)} />
            )}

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
              navigateToView('shop', { department: dept });
            }}
            onSelectProduct={(product) => {
              navigateToView('shop', { department: product.department });
            }}
            onOpenCustomOrder={() => navigateToView('custom', { orderMode: 'custom' })}
            onOpenStories={() => navigateToView('library')}
            isProductWishlisted={isProductWishlisted}
            onToggleProductWishlist={(product) =>
              handleToggleProductWishlist(product)
            }
          />
        )}

        {activeView === 'shop' && (
          <KolponaShop
            locale={locale}
            initialDepartment={shopDepartment}
            onDepartmentChange={(nextDept) => {
              setShopDepartment(nextDept);
              const nextPath = buildPathForView('shop', nextDept);
              if (window.location.pathname !== nextPath) {
                window.history.pushState({}, '', nextPath);
              }
            }}
            onAddToCart={handleAddToCart}
            onOpenCustomOrder={(preset, productId, dept) => {
              setCustomOrderPreset(preset || '');
              setOrderPortalProductId(productId || '');
              if (dept) setOrderPortalDept(dept);
              navigateToView(productId ? 'order' : 'custom', {
                orderMode: productId ? 'product' : 'custom',
              });
            }}
            onOpenStory={handleOpenStory}
            isProductWishlisted={isProductWishlisted}
            onToggleProductWishlist={handleToggleProductWishlist}
            onOpenWishlist={() => navigateToView('wishlist')}
            wishlistCount={totalWishlistCount}
          />
        )}

        {activeView === 'wishlist' && (
          <KolponaWishlist
            locale={locale}
            items={wishlistItems}
            stories={allStories}
            voices={savedVoices}
            attachments={attachments}
            authUser={authUser}
            isSyncing={isWishlistSyncing}
            onRemoveItem={handleRemoveWishlistItem}
            onClearWishlist={handleClearWishlist}
            onAddToCart={handleAddToCart}
            onMoveAllProductsToBag={handleMoveAllProductsToBag}
            onOpenShop={(dept) => {
              navigateToView('shop', { department: dept || 'all' });
            }}
            onOpenStory={handleOpenStory}
            onOpenLibrary={() => navigateToView('library')}
          />
        )}

        {(activeView === 'order' || activeView === 'custom') && (
          <KolponaCustomOrder
            locale={locale}
            initialMode={orderPortalMode}
            initialDepartment={orderPortalDept}
            initialProductId={orderPortalProductId}
            initialTheme={customOrderPreset}
            onBackToShop={() => navigateToView('shop', { department: 'all' })}
            onOpenContact={() => navigateToView('contact')}
          />
        )}

        {activeView === 'contact' && (
          <KolponaContact
            locale={locale}
            onOpenOrderPortal={() =>
              navigateToView('order', { orderMode: 'product' })
            }
          />
        )}

        {activeView === 'studio' && (
          <KolponaStudio
            locale={locale}
            onAuthChange={(u) => setAuthUser(u)}
            canPublishStories={canPublishStories}
            canManageContent={canManageContent}
            onNavigate={(v) => navigateToView(v)}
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
            isStoryWishlisted={isStoryWishlisted}
            onToggleStoryWishlist={handleToggleStoryWishlist}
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
              isWishlisted={isStoryWishlisted(activeStory.id)}
              onToggleWishlist={() => handleToggleStoryWishlist(activeStory)}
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
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'all' })}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'শপ' : 'Shop'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'stories' })}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'গল্প ও ছবি' : 'Stories & Art'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'bamboo' })}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'বাঁশ' : 'Bamboo'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'woodcraft' })}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'কাঠ' : 'Woodcraft'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('order', { orderMode: 'product' })}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'অর্ডার পোর্টাল' : 'Order Portal'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('contact')}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'যোগাযোগ' : 'Contact'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('studio')}
              className="font-ui font-medium text-[#49372D] hover:underline hover:underline-offset-4 dark:text-[#F4EBDD]"
            >
              {isBn ? 'স্টুডিও' : 'About'}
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

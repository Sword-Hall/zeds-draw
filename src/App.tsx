/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ErrorInfo, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Moon, ShoppingBag, Sun } from 'lucide-react';
import { BUILT_IN_STORIES } from '@/data/storyData';
import { formatBdt, KOLPONA_PRODUCTS } from '@/data/kolponaData';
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
import { ShareDialog, ShareTarget } from '@/components/ShareDialog';
import { StoryLibrary } from '@/components/StoryLibrary';
import { StoryReader } from '@/components/StoryReader';
import { VoiceStudio } from '@/components/VoiceStudio';
import { ShareStoryStudio } from '@/components/ShareStoryStudio';
import { KindnessGarden } from '@/components/KindnessGarden';
import { FamilyGuide } from '@/components/FamilyGuide';
import { ControlPanel } from '@/components/ControlPanel';
import { WisdomArchive } from '@/components/WisdomArchive';
import { AuthBar } from '@/components/AuthBar';
import { BotanicalPollenCanvas } from '@/components/BotanicalEffects';
import { BotanicalViewTransition } from '@/components/BotanicalViewTransition';
import { BambooGroves } from '@/components/BambooGroves';
import { BambooSoundMixer } from '@/components/BambooSoundMixer';
import { FlyingBird } from '@/components/FlyingBird';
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
        <div className="flex min-h-screen items-center justify-center bg-[#FCFBF7] p-6 text-[#3B3328] dark:bg-[#161C18] dark:text-[#F0E5C9]">
          <div className="max-w-md rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-8 text-center dark:border-[#334137] dark:bg-[#1E2620]">
            <h1 className="font-display text-2xl">Something needed a pause</h1>
            <p className="mt-2 text-sm text-[#645847] dark:text-[#B8AC96]">
              We hit an unexpected issue while syncing your studio data.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-organic mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F0E5C9] hover:bg-[#1B3A2A]"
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
  productId?: string;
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

    const productParam = params.get('product');
    if (productParam) {
      const matched = KOLPONA_PRODUCTS.find((p) => p.id === productParam);
      return {
        view: 'shop',
        department: matched?.department ?? 'all',
        orderMode: 'product',
        productId: productParam,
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
      const saved = localStorage.getItem('kathchorki_locale');
      if (saved === 'bn' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'bn';
  });

  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [shopDepartment, setShopDepartment] = useState<ProductDepartment | 'all'>(
    initialRoute.department
  );
  const [selectedShopProductId, setSelectedShopProductId] = useState<string | undefined>(
    initialRoute.productId
  );
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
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
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty(
        '--site-header-height',
        `${Math.round(headerEl.getBoundingClientRect().height)}px`
      );
    };

    updateHeaderHeight();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateHeaderHeight);
      observer.observe(headerEl);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateHeaderHeight, { passive: true });
    return () => window.removeEventListener('resize', updateHeaderHeight);
  }, []);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('zayd_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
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
    document.documentElement.lang = locale;
    try {
      localStorage.setItem('kathchorki_locale', locale);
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

  const {
    isAmbientOn,
    toggleAmbient,
    isBambooWindOn,
    toggleBambooWind,
    bambooLayers,
    setBambooLayer,
    applyBambooPreset,
  } = useAmbientSound();

  const navigateToView = useCallback(
    (
      view: AppView,
      opts?: { department?: ProductDepartment | 'all'; orderMode?: OrderEntryType; productId?: string }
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
      if (opts?.productId !== undefined) {
        setSelectedShopProductId(opts.productId);
      } else if (view !== 'shop') {
        setSelectedShopProductId(undefined);
      }
      if (opts?.orderMode !== undefined) {
        setOrderPortalMode(opts.orderMode);
      } else if (view === 'order') {
        setOrderPortalMode('product');
      } else if (view === 'custom') {
        setOrderPortalMode('custom');
      }

      setActiveView(view);
      const basePath = buildPathForView(view, nextDept);
      const nextPath =
        view === 'shop' && opts?.productId
          ? `${basePath}?product=${encodeURIComponent(opts.productId)}`
          : basePath;
      if (window.location.pathname + window.location.search !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [canPublishStories, canManageContent, narration, shopDepartment]
  );

  const handleOpenShareStoryDialog = useCallback((story: StoryRecord) => {
    const shareUrl = `${window.location.origin}/storyhouse?story=${encodeURIComponent(story.id)}`;
    setShareTarget({
      kind: 'story',
      id: story.id,
      title: story.title,
      subtitle: story.subtitle || story.description,
      imageUrl: story.coverImage,
      url: shareUrl,
      metaLabel: `${story.authorName} · ${story.chapters.length} ${
        story.chapters.length === 1 ? 'Chapter' : 'Chapters'
      }`,
    });
  }, []);

  const handleOpenShareProductDialog = useCallback(
    (product: KolponaProduct) => {
      const shareUrl = `${window.location.origin}${buildPathForView('shop', product.department)}?product=${encodeURIComponent(product.id)}`;
      const title = locale === 'bn' ? product.nameBn : product.nameEn;
      const subtitle = locale === 'bn' ? product.subtitleBn : product.subtitleEn;
      setShareTarget({
        kind: 'product',
        id: product.id,
        title,
        subtitle,
        imageUrl: product.image,
        url: shareUrl,
        metaLabel: `${product.collectionName || product.department} · ${formatBdt(
          product.priceBdt,
          locale
        )}`,
      });
    },
    [locale]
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
    { dept: 'bamboo', en: 'Bamboo', bn: 'বাঁশের কাজ' },
    { dept: 'woodcraft', en: 'Woodcraft', bn: 'কাঠের কাজ' },
    { dept: 'gifts', en: 'Custom Gifts', bn: 'কাস্টম উপহার' },
  ];

  return (
    <div className="relative min-h-screen bg-[#FCFBF7] text-[#3B3328] transition-colors duration-200 dark:bg-[#161C18] dark:text-[#F0E5C9]">
      <div
        className="paper-grain-overlay pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
      <BotanicalPollenCanvas />
      <BambooGroves />
      <FlyingBird />
      <BotanicalViewTransition
        transitionKey={
          activeView === 'shop'
            ? `${activeView}-${shopDepartment}`
            : activeView === 'reader'
            ? `${activeView}-${activeStoryId}`
            : activeView
        }
      />

      {/* Top Navigation Bar (English) */}
      <header
        ref={headerRef}
        className="sticky top-0 z-30 border-b border-[#D4C3A3] bg-[#FCFBF7]/95 backdrop-blur-sm dark:border-[#334137] dark:bg-[#161C18]/95"
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigateToView('home')}
            className="font-display text-left text-lg font-semibold tracking-tight text-[#244B37] whitespace-nowrap shrink-0 sm:text-xl dark:text-[#F0E5C9]"
          >
            Kathchorki
          </button>

          <nav aria-label={isBn ? "প্রধান নেভিগেশন" : "Primary"} className="hidden items-center gap-6 md:flex">
            <button
              type="button"
              onClick={() => navigateToView('home')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 decoration-[#B18A52] ${
                activeView === 'home'
                  ? 'text-[#244B37] underline underline-offset-4 dark:text-[#879A78]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
              }`}
            >
              {isBn ? 'হোম' : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'all' })}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 decoration-[#B18A52] ${
                activeView === 'shop'
                  ? 'text-[#244B37] underline underline-offset-4 dark:text-[#879A78]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
              }`}
            >
              {isBn ? 'শপ' : 'Shop'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('library')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 decoration-[#B18A52] ${
                isStorySection
                  ? 'text-[#244B37] underline underline-offset-4 dark:text-[#879A78]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
              }`}
            >
              {isBn ? 'গল্পঘর' : 'Storyhouse'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('order', { orderMode: 'product' })}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 decoration-[#B18A52] ${
                isOrderSection
                  ? 'text-[#244B37] underline underline-offset-4 dark:text-[#879A78]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
              }`}
            >
              {isBn ? 'অর্ডার' : 'Order Portal'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('contact')}
              className={`font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline hover:underline-offset-4 decoration-[#B18A52] ${
                activeView === 'contact'
                  ? 'text-[#244B37] underline underline-offset-4 dark:text-[#879A78]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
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
              className={`btn-organic inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                activeView === 'wishlist'
                  ? 'border-[#B18A52] bg-[#B18A52]/15 text-[#244B37] dark:border-[#C99F61] dark:bg-[#C99F61]/15 dark:text-[#F0E5C9]'
                  : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#3B3328] hover:bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9] dark:hover:bg-[#27322A]'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  totalWishlistCount > 0 ? 'fill-[#B18A52] text-[#B18A52] dark:fill-[#C99F61] dark:text-[#C99F61]' : ''
                }`}
                aria-hidden="true"
              />
              <span className="tabular-nums">{isBn ? `পছন্দ (${totalWishlistCount})` : `Wishlist (${totalWishlistCount})`}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="btn-organic inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F0E5C9] whitespace-nowrap shrink-0 hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{isBn ? `ব্যাগ (${totalBagCount})` : `Bag (${totalBagCount})`}</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="grid grid-cols-5 border-t border-[#D4C3A3]/70 px-2 py-1.5 md:hidden dark:border-[#334137]/70"
        >
          {(
            [
              { id: 'home', label: isBn ? 'হোম' : 'Home' },
              { id: 'shop', label: isBn ? 'শপ' : 'Shop' },
              { id: 'library', label: isBn ? 'গল্প' : 'Stories' },
              { id: 'order', label: isBn ? 'অর্ডার' : 'Order' },
              { id: 'contact', label: isBn ? 'যোগাযোগ' : 'Contact' },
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
                  ? 'text-[#244B37] underline underline-offset-4 decoration-[#B18A52] dark:text-[#879A78]'
                  : 'text-[#645847] dark:text-[#B8AC96]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Quiet Utility Strip: Category Quick Routes + Story Sub-tools + Language/Theme */}
      <div className="relative z-[25] border-b border-[#D4C3A3]/70 bg-[#F9F7F1]/85 dark:border-[#334137]/70 dark:bg-[#1E2620]/80">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {isStorySection ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateToView('library')}
                  className={`font-medium hover:underline decoration-[#B18A52] ${
                    activeView === 'library'
                      ? 'text-[#244B37] dark:text-[#879A78]'
                      : 'text-[#645847] dark:text-[#B8AC96]'
                  }`}
                >
                  {isBn ? 'গল্পের সংগ্রহ' : 'Story Library'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('reader')}
                  className={`font-medium hover:underline decoration-[#B18A52] ${
                    activeView === 'reader'
                      ? 'text-[#244B37] dark:text-[#879A78]'
                      : 'text-[#645847] dark:text-[#B8AC96]'
                  }`}
                >
                  {isBn ? 'গল্প পড়ুন' : 'Story Reader'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('kindness')}
                  className={`font-medium hover:underline decoration-[#B18A52] ${
                    activeView === 'kindness'
                      ? 'text-[#244B37] dark:text-[#879A78]'
                      : 'text-[#645847] dark:text-[#B8AC96]'
                  }`}
                >
                  {isBn ? 'ভালো কাজের বাগান' : 'Kindness Tree'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('wisdom')}
                  className={`font-medium hover:underline decoration-[#B18A52] ${
                    activeView === 'wisdom'
                      ? 'text-[#244B37] dark:text-[#879A78]'
                      : 'text-[#645847] dark:text-[#B8AC96]'
                  }`}
                >
                  {isBn ? 'আয়াত ও হাদিস' : 'Ayats & Hadiths'}
                </button>
                {canManageContent && (
                  <button
                    type="button"
                    onClick={() => handleOpenVoiceStudio()}
                    className={`font-medium hover:underline decoration-[#B18A52] ${
                      activeView === 'voices'
                        ? 'text-[#244B37] dark:text-[#879A78]'
                        : 'text-[#645847] dark:text-[#B8AC96]'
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
                    className={`font-medium transition-colors hover:underline decoration-[#B18A52] ${
                      activeView === 'shop' && shopDepartment === cat.dept
                        ? 'text-[#244B37] dark:text-[#879A78]'
                        : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
                    }`}
                  >
                    {isBn ? cat.bn : cat.en}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => navigateToView('custom', { orderMode: 'custom' })}
                  className={`font-medium transition-colors hover:underline decoration-[#B18A52] ${
                    activeView === 'custom'
                      ? 'text-[#244B37] dark:text-[#879A78]'
                      : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
                  }`}
                >
                  {isBn ? 'কাস্টম অর্ডার' : 'Custom Requests'}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView('studio')}
                  className={`font-medium transition-colors hover:underline decoration-[#B18A52] ${
                    activeView === 'studio'
                      ? 'text-[#244B37] dark:text-[#879A78]'
                      : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
                  }`}
                >
                  {isBn ? 'আমাদের সম্পর্কে' : 'About Studio'}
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
              className="inline-flex items-center rounded-md border border-[#D4C3A3] bg-[#FFFFFF] p-0.5 dark:border-[#334137] dark:bg-[#161C18]"
            >
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  locale === 'en'
                    ? 'bg-[#244B37] text-[#F0E5C9] dark:bg-[#879A78] dark:text-[#161C18]'
                    : 'text-[#645847] dark:text-[#B8AC96]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale('bn')}
                className={`font-bengali rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  locale === 'bn'
                    ? 'bg-[#244B37] text-[#F0E5C9] dark:bg-[#879A78] dark:text-[#161C18]'
                    : 'text-[#645847] dark:text-[#B8AC96]'
                }`}
              >
                বাংলা
              </button>
            </div>

            <BambooSoundMixer
              locale={locale}
              isOn={isBambooWindOn}
              onToggle={toggleBambooWind}
              layers={bambooLayers}
              onChangeLayer={setBambooLayer}
              onApplyPreset={applyBambooPreset}
              variant="compact"
              align="right"
            />

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="btn-organic inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#D4C3A3] bg-[#FFFFFF] text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-[#C99F61]" /> : <Moon className="h-3.5 w-3.5 text-[#244B37]" />}
            </button>
          </div>
        </div>
      </div>

      <main id="top" className="relative z-20">
        <div
          key={
            activeView === 'shop'
              ? `${activeView}-${shopDepartment}`
              : activeView === 'reader'
              ? `${activeView}-${activeStoryId}`
              : activeView
          }
          className="animate-paper-unfold"
        >
        {activeView === 'home' && (
          <KolponaHome
            locale={locale}
            onSelectDepartment={(dept) => {
              navigateToView('shop', { department: dept });
            }}
            onSelectProduct={(product) => {
              navigateToView('shop', { department: product.department, productId: product.id });
            }}
            onOpenCustomOrder={() => navigateToView('custom', { orderMode: 'custom' })}
            onOpenStories={() => navigateToView('library')}
            isProductWishlisted={isProductWishlisted}
            onToggleProductWishlist={(product) =>
              handleToggleProductWishlist(product)
            }
            onShareProduct={handleOpenShareProductDialog}
          />
        )}

        {activeView === 'shop' && (
          <KolponaShop
            locale={locale}
            initialDepartment={shopDepartment}
            initialProductId={selectedShopProductId}
            onClearInitialProduct={() => {
              setSelectedShopProductId(undefined);
              const nextPath = buildPathForView('shop', shopDepartment);
              if (window.location.pathname + window.location.search !== nextPath) {
                window.history.replaceState({}, '', nextPath);
              }
            }}
            onDepartmentChange={(nextDept) => {
              setShopDepartment(nextDept);
              setSelectedShopProductId(undefined);
              const nextPath = buildPathForView('shop', nextDept);
              if (window.location.pathname + window.location.search !== nextPath) {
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
            onShareProduct={handleOpenShareProductDialog}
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
            locale={locale}
            stories={allStories}
            voices={savedVoices}
            attachments={attachments}
            onOpenStory={handleOpenStory}
            onOpenVoiceStudio={handleOpenVoiceStudio}
            onOpenShareStory={() => navigateToView('share')}
            onShareStory={handleOpenShareStoryDialog}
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
              isBambooWindOn={isBambooWindOn}
              onToggleBambooWind={toggleBambooWind}
              bambooLayers={bambooLayers}
              onChangeBambooLayer={setBambooLayer}
              onApplyBambooPreset={applyBambooPreset}
              locale={locale}
              savedVoices={savedVoices}
              attachment={attachments[activeStory.id]}
              attachments={attachments}
              onOpenVoiceStudio={handleOpenVoiceStudio}
              canManageContent={canManageContent}
              onBackToLibrary={() => navigateToView('library')}
              isWishlisted={isStoryWishlisted(activeStory.id)}
              onToggleWishlist={() => handleToggleStoryWishlist(activeStory)}
              onShareStory={() => handleOpenShareStoryDialog(activeStory)}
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
        </div>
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

      <ShareDialog
        target={shareTarget}
        locale={locale}
        onClose={() => setShareTarget(null)}
      />

      <footer className="relative z-20 border-t border-[#D4C3A3] bg-[#F9F7F1] py-9 dark:border-[#334137] dark:bg-[#1E2620]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#645847] sm:px-6 lg:px-8 dark:text-[#B8AC96]">
          <p className="font-prose">
            {isBn ? (
              <>
                কাঠের কাজচড়কি (Kathchorki) ·{' '}
                <a
                  href="https://swordhall.tech"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#244B37] underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:text-[#F0E5C9] dark:hover:text-[#879A78]"
                >
                  সোর্ড হল (swordhall.tech)
                </a>
                -এর একটি সৃজনশীল উদ্যোগ · kathchorki.swordhall.tech
              </>
            ) : (
              <>
                কাঠের কাজচড়কি · Kathchorki — An independent creative studio by{' '}
                <a
                  href="https://swordhall.tech"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#244B37] underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:text-[#F0E5C9] dark:hover:text-[#879A78]"
                >
                  Sword Hall (swordhall.tech)
                </a>{' '}
                · kathchorki.swordhall.tech
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'all' })}
              className="font-ui font-medium text-[#3B3328] hover:text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#F0E5C9]"
            >
              {isBn ? 'শপ' : 'Shop'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'stories' })}
              className="font-ui font-medium text-[#3B3328] hover:text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#F0E5C9]"
            >
              {isBn ? 'গল্প ও ছবি' : 'Stories & Art'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'bamboo' })}
              className="font-ui font-medium text-[#3B3328] hover:text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#F0E5C9]"
            >
              {isBn ? 'বাঁশের কাজ' : 'Bamboo'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('shop', { department: 'woodcraft' })}
              className="font-ui font-medium text-[#3B3328] hover:text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#F0E5C9]"
            >
              {isBn ? 'কাঠের কাজ' : 'Woodcraft'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('order', { orderMode: 'product' })}
              className="font-ui font-medium text-[#3B3328] hover:text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#F0E5C9]"
            >
              {isBn ? 'অর্ডার দিন' : 'Order Portal'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('contact')}
              className="font-ui font-medium text-[#3B3328] hover:text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#F0E5C9]"
            >
              {isBn ? 'কথা বলুন' : 'Contact'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('studio')}
              className="font-ui font-medium text-[#3B3328] hover:text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#F0E5C9]"
            >
              {isBn ? 'আমাদের সম্পর্কে' : 'About'}
            </button>
            {canManageContent && (
              <button
                type="button"
                onClick={() => navigateToView('control')}
                className="font-ui font-medium text-[#244B37] hover:underline hover:underline-offset-4 decoration-[#B18A52] dark:text-[#879A78]"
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

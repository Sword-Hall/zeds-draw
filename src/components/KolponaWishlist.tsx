import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Heart,
  LogIn,
  ShoppingBag,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  AppLocale,
  KolponaProduct,
  ProductDepartment,
  StoryAudioAttachment,
  StoryHue,
  StoryRecord,
  StoredVoiceRecord,
  WishlistItem,
} from '@/types/story';
import { formatBdt, KOLPONA_PRODUCTS } from '@/data/kolponaData';
import { signInWithGoogle } from '@/utils/firebase';

const STORY_PLATE_BG: Record<StoryHue, string> = {
  clay: 'from-[#F7EFE0] via-[#EFE1C6] to-[#E2CBA8] dark:from-[#261F17] dark:via-[#2E251B] dark:to-[#3A2E21]',
  sage: 'from-[#EAF0E6] via-[#DCE7D8] to-[#CADBC5] dark:from-[#17231C] dark:via-[#1B2B22] dark:to-[#21352A]',
  sky: 'from-[#E9EFF0] via-[#DCE6E7] to-[#CAD9DC] dark:from-[#172226] dark:via-[#1C2A2F] dark:to-[#22343A]',
  gold: 'from-[#F7F0DE] via-[#EFE1C0] to-[#E3CFA4] dark:from-[#262015] dark:via-[#2E2618] dark:to-[#392E1C]',
  dusk: 'from-[#EAEBE6] via-[#DFE1DA] to-[#CFD3CA] dark:from-[#1B201E] dark:via-[#212824] dark:to-[#28312B]',
  rose: 'from-[#F5E9E4] via-[#ECDCD4] to-[#E1CAC0] dark:from-[#281C19] dark:via-[#31221E] dark:to-[#3B2823]',
};

type WishlistFilter = 'all' | 'product' | 'story';

interface KolponaWishlistProps {
  locale: AppLocale;
  items: WishlistItem[];
  stories: StoryRecord[];
  voices: StoredVoiceRecord[];
  attachments: Record<string, StoryAudioAttachment>;
  authUser: import('firebase/auth').User | null;
  isSyncing: boolean;
  onRemoveItem: (key: string) => void;
  onClearWishlist: () => void;
  onAddToCart: (
    product: KolponaProduct,
    selectedOption: string,
    personalizationNote: string
  ) => void;
  onMoveAllProductsToBag: (products: Array<{ product: KolponaProduct; item: WishlistItem }>) => void;
  onOpenShop: (department?: ProductDepartment | 'all') => void;
  onOpenStory: (storyId: string) => void;
  onOpenLibrary: () => void;
}

export function KolponaWishlist({
  locale,
  items,
  stories,
  voices,
  attachments,
  authUser,
  isSyncing,
  onRemoveItem,
  onClearWishlist,
  onAddToCart,
  onMoveAllProductsToBag,
  onOpenShop,
  onOpenStory,
  onOpenLibrary,
}: KolponaWishlistProps) {
  const isBn = locale === 'bn';
  const [filter, setFilter] = useState<WishlistFilter>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [movedAllNotice, setMovedAllNotice] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const savedProducts = useMemo(() => {
    return items
      .filter((entry) => entry.kind === 'product')
      .map((entry) => ({
        item: entry,
        product: KOLPONA_PRODUCTS.find((p) => p.id === entry.itemId),
      }))
      .filter(
        (pair): pair is { item: WishlistItem; product: KolponaProduct } =>
          Boolean(pair.product)
      );
  }, [items]);

  const savedStories = useMemo(() => {
    return items
      .filter((entry) => entry.kind === 'story')
      .map((entry) => ({
        item: entry,
        story: stories.find((s) => s.id === entry.itemId),
      }))
      .filter(
        (pair): pair is { item: WishlistItem; story: StoryRecord } =>
          Boolean(pair.story)
      );
  }, [items, stories]);

  const totalSavedCount = savedProducts.length + savedStories.length;

  const getAttachedVoicesCount = (story: StoryRecord): number => {
    const att = attachments[story.id];
    if (!att) return 0;
    const chapterCount = Object.keys(att.chapterVoiceIds || {}).filter((chId) =>
      voices.some((v) => v.id === att.chapterVoiceIds[chId])
    ).length;
    const hasFull =
      att.fullStoryVoiceId && voices.some((v) => v.id === att.fullStoryVoiceId) ? 1 : 0;
    return chapterCount + hasFull;
  };

  const handleMoveSingleToBag = (product: KolponaProduct, item: WishlistItem) => {
    const defaultOpt = isBn ? product.optionsBn[0] : product.optionsEn[0];
    onAddToCart(
      product,
      item.selectedOption || defaultOpt || 'Standard',
      item.personalizationNote || ''
    );
    setJustAddedKey(item.key);
    window.setTimeout(() => setJustAddedKey(null), 1600);
  };

  const handleMoveAll = () => {
    if (savedProducts.length === 0) return;
    onMoveAllProductsToBag(savedProducts);
    setMovedAllNotice(true);
    window.setTimeout(() => setMovedAllNotice(false), 2000);
  };

  const handleGoogleSignIn = async () => {
    setSignInError(null);
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      setSignInError(
        isBn ? 'গুগল সাইন-ইন সম্পন্ন হয়নি।' : 'Google sign-in was cancelled.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const showProducts = filter === 'all' || filter === 'product';
  const showStories = filter === 'all' || filter === 'story';
  const filteredEmpty =
    (filter === 'all' && totalSavedCount === 0) ||
    (filter === 'product' && savedProducts.length === 0) ||
    (filter === 'story' && savedStories.length === 0);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="border-b border-[#D4C3A3] pb-8 dark:border-[#334137]">
        <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
          {isBn
            ? 'কাঠচড়কি পছন্দের তালিকা · পণ্য ও গল্পের সংগ্রহ'
            : 'Kathchorki Saved Keepsakes · Crafts & Storybooks'}
        </p>

        <div className="mt-2 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1
              className={`text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'আপনার পছন্দের তালিকা' : 'Your Saved Wishlist'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#645847] sm:text-base dark:text-[#DED2B8]">
              {isBn
                ? 'কাঠচড়কি শপের প্রিয় কারুশিল্প ও গল্পঘরের পছন্দের গল্পগুলো এখানে সংরক্ষিত থাকে—যেকোনো সময় অর্ডার ব্যাগে নিন বা পড়তে শুরু করুন।'
                : 'Keep handcrafted Kathchorki pieces and favorite illustrated storybooks together in one quiet shelf—ready to move to your bag or read aloud anytime.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {savedProducts.length > 0 && (
              <button
                type="button"
                onClick={handleMoveAll}
                className="btn-organic inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F7EFE0] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
              >
                {movedAllNotice ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isBn ? 'সব পণ্য ব্যাগে যোগ হয়েছে' : 'All Products Added to Bag'}
                    </span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isBn
                        ? `সব পণ্য ব্যাগে নিন (${savedProducts.length})`
                        : `Add All Products to Bag (${savedProducts.length})`}
                    </span>
                  </>
                )}
              </button>
            )}

            {totalSavedCount > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn-organic inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#3B3328] whitespace-nowrap transition-colors hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'তালিকা খালি করুন' : 'Clear Wishlist'}</span>
              </button>
            )}

            {confirmClear && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#B18A52]/60 bg-[#F9F7F1] px-3 py-1.5 dark:border-[#C99F61]/50 dark:bg-[#1E2620]">
                <span className="text-xs font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                  {isBn ? 'সব মুছে ফেলবেন?' : 'Clear all saved items?'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearWishlist();
                    setConfirmClear(false);
                  }}
                  className="rounded-md bg-[#9B442E] px-2.5 py-1 text-xs font-medium text-[#F7EFE0] hover:opacity-90"
                >
                  {isBn ? 'হ্যাঁ, মুছুন' : 'Yes, clear'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md border border-[#D4C3A3] px-2.5 py-1 text-xs font-medium text-[#3B3328] dark:border-[#334137] dark:text-[#F0E5C9]"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sync Banner */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] px-4 py-3 text-xs dark:border-[#334137] dark:bg-[#1E2620]">
          {authUser ? (
            <p className="text-[#645847] dark:text-[#DED2B8]">
              <span className="font-semibold text-[#244B37] dark:text-[#879A78]">
                {isSyncing
                  ? isBn
                    ? 'সিঙ্ক হচ্ছে…'
                    : 'Syncing…'
                  : isBn
                  ? 'অ্যাকাউন্টে সংরক্ষিত'
                  : 'Synced to your account'}
              </span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{authUser.email || authUser.displayName}</span>
            </p>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <p className="text-[#645847] dark:text-[#DED2B8]">
                {isBn
                  ? 'এই ডিভাইসে সংরক্ষিত আছে। সব ডিভাইসে সিঙ্ক করতে Google দিয়ে সাইন ইন করুন।'
                  : 'Saved on this browser. Sign in with Google to sync your wishlist across devices.'}
              </p>
              <button
                type="button"
                disabled={isSigningIn}
                onClick={handleGoogleSignIn}
                className="btn-organic inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#244B37] px-3 py-1.5 text-xs font-medium text-[#F7EFE0] hover:bg-[#1B3A2A] disabled:opacity-60 dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'Google সাইন ইন' : 'Sign In to Sync'}</span>
              </button>
            </div>
          )}
          {signInError && (
            <p className="text-xs text-[#9B442E] dark:text-[#F3B59B]">{signInError}</p>
          )}
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Wishlist item types"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#D4C3A3] bg-[#F1ECE1]/70 p-1 dark:border-[#334137] dark:bg-[#1E2620]"
        >
          {(
            [
              {
                id: 'all',
                en: `All Saved (${totalSavedCount})`,
                bn: `সব (${totalSavedCount})`,
              },
              {
                id: 'product',
                en: `Kathchorki Products (${savedProducts.length})`,
                bn: `পণ্য (${savedProducts.length})`,
              },
              {
                id: 'story',
                en: `Storybooks (${savedStories.length})`,
                bn: `গল্পের বই (${savedStories.length})`,
              },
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
              {isBn ? tab.bn : tab.en}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs">
          <button
            type="button"
            onClick={() => onOpenShop('all')}
            className="inline-flex items-center gap-1 font-medium text-[#244B37] hover:underline dark:text-[#C99F61]"
          >
            <span>{isBn ? 'শপ দেখুন' : 'Browse Shop'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex items-center gap-1 font-medium text-[#516446] hover:underline dark:text-[#879A78]"
          >
            <span>{isBn ? 'গল্পঘরে যান' : 'Browse Storybooks'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Empty State */}
      {filteredEmpty ? (
        <section className="mt-8 rounded-2xl border border-dashed border-[#D4C3A3] bg-[#F9F7F1] p-12 text-center dark:border-[#334137] dark:bg-[#1E2620]">
          <Heart
            className="mx-auto h-10 w-10 text-[#B18A52] dark:text-[#C99F61]"
            aria-hidden="true"
          />
          <h2
            className={`mt-4 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9] ${
              isBn ? 'font-bengali' : 'font-display'
            }`}
          >
            {filter === 'product'
              ? isBn
                ? 'কোনো পণ্য এখনো সেভ করা হয়নি'
                : 'No saved Kathchorki products yet'
              : filter === 'story'
              ? isBn
                ? 'কোনো গল্পের বই এখনো সেভ করা হয়নি'
                : 'No saved storybooks yet'
              : isBn
              ? 'আপনার পছন্দের তালিকা এখনো খালি'
              : 'Your wishlist is waiting for its first keepsake'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#645847] dark:text-[#DED2B8]">
            {isBn
              ? 'শপ থেকে বাঁশের আলো, কাঠের স্মৃতির বাক্স অথবা গল্পঘর থেকে পছন্দের গল্পের পাশে থাকা হার্ট আইকনে ট্যাপ করে এখানে সেভ করুন।'
              : 'Tap the heart icon on any handcrafted product in the shop or any illustrated tale in the Story Library to save it here.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenShop('all')}
              className="btn-organic inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F7EFE0] hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C99F61]" aria-hidden="true" />
              <span>{isBn ? 'কাঠচড়কি শপ ঘুরে দেখুন' : 'Explore Kathchorki Shop'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenLibrary}
              className="btn-organic inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-5 py-2 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#516446] dark:text-[#879A78]" aria-hidden="true" />
              <span>{isBn ? 'গল্পের লাইব্রেরি খুলুন' : 'Browse Storybooks'}</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="mt-8 space-y-12">
          {/* Saved Products */}
          {showProducts && savedProducts.length > 0 && (
            <section aria-label="Saved Kathchorki products">
              <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-[#D4C3A3]/80 pb-3 dark:border-[#334137]/80">
                <h2
                  className={`text-xl font-normal text-[#244B37] sm:text-2xl dark:text-[#F0E5C9] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn
                    ? `সংরক্ষিত কারুশিল্প ও বই (${savedProducts.length})`
                    : `Saved Kathchorki Products (${savedProducts.length})`}
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenShop('all')}
                  className="text-xs font-medium text-[#244B37] hover:underline dark:text-[#C99F61]"
                >
                  {isBn ? 'আরও পণ্য দেখুন' : 'Explore more in Shop'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {savedProducts.map(({ product, item }) => (
                  <article
                    key={item.key}
                    className="paper-card group flex flex-col overflow-hidden rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#1E2620]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D4C3A3] bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18]">
                      <img
                        src={product.image}
                        alt={isBn ? product.nameBn : product.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${isBn ? product.nameBn : product.nameEn} from wishlist`}
                        className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#B18A52] shadow-sm transition-transform hover:scale-105 dark:bg-[#161C18]/95 dark:text-[#C99F61]"
                      >
                        <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="font-ui text-xs text-[#736553] dark:text-[#B8AC96]">
                          {product.collectionName || product.department}
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span>{isBn ? product.leadTimeBn : product.leadTimeEn}</span>
                        </p>
                        <h3
                          className={`mt-1.5 text-lg font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                            isBn ? 'font-bengali' : 'font-display'
                          }`}
                        >
                          {isBn ? product.nameBn : product.nameEn}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-[#645847] dark:text-[#DED2B8]">
                          {isBn ? product.subtitleBn : product.subtitleEn}
                        </p>

                        {(item.selectedOption || item.personalizationNote) && (
                          <div className="mt-3 rounded-lg border border-[#D4C3A3]/80 bg-[#FFFFFF] px-3 py-2 text-xs dark:border-[#334137] dark:bg-[#161C18]">
                            {item.selectedOption && (
                              <p className="font-medium text-[#3B3328] dark:text-[#DED2B8]">
                                {item.selectedOption}
                              </p>
                            )}
                            {item.personalizationNote && (
                              <p className="mt-0.5 italic text-[#516446] dark:text-[#879A78]">
                                “{item.personalizationNote}”
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 border-t border-[#D4C3A3] pt-4 dark:border-[#334137]">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-ui text-base font-semibold text-[#244B37] tabular-nums dark:text-[#F0E5C9]">
                            {product.isStartingPrice && (
                              <span className="mr-1 text-xs font-normal text-[#736553] dark:text-[#B8AC96]">
                                {isBn ? 'শুরু' : 'From'}
                              </span>
                            )}
                            {formatBdt(product.priceBdt, locale)}
                          </p>
                          <span className="font-ui text-xs text-[#516446] dark:text-[#879A78]">
                            {product.availability === 'ready-stock'
                              ? isBn
                                ? 'স্টকে প্রস্তুত'
                                : 'Ready to ship'
                              : isBn
                              ? 'অর্ডারে তৈরি'
                              : 'Made to order'}
                          </span>
                        </div>

                        <div className="mt-3.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleMoveSingleToBag(product, item)}
                            className="btn-organic inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#244B37] px-3 py-2 text-xs font-medium text-[#F7EFE0] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                          >
                            {justAddedKey === item.key ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isBn ? 'ব্যাগে যোগ হয়েছে' : 'Added to Bag'}</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isBn ? 'ব্যাগে নিন' : 'Add to Bag'}</span>
                              </>
                            )}
                          </button>

                          {product.linkedStoryId ? (
                            <button
                              type="button"
                              onClick={() => onOpenStory(product.linkedStoryId!)}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#516446] px-3 py-2 text-xs font-medium text-[#516446] hover:bg-[#516446]/10 dark:border-[#879A78] dark:text-[#879A78]"
                            >
                              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isBn ? 'নমুনা পড়ুন' : 'Read'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenShop(product.department)}
                              className="inline-flex min-h-[38px] items-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                            >
                              {isBn ? 'শপে দেখুন' : 'Shop'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${isBn ? product.nameBn : product.nameEn}`}
                            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-[#D4C3A3] text-[#736553] hover:bg-[#F1ECE1] hover:text-[#9B442E] dark:border-[#334137] dark:text-[#B8AC96] dark:hover:bg-[#161C18]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Saved Storybooks */}
          {showStories && savedStories.length > 0 && (
            <section aria-label="Saved storybooks">
              <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-[#D4C3A3]/80 pb-3 dark:border-[#334137]/80">
                <h2
                  className={`text-xl font-normal text-[#244B37] sm:text-2xl dark:text-[#F0E5C9] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn
                    ? `সংরক্ষিত গল্পের বই (${savedStories.length})`
                    : `Saved Storybooks (${savedStories.length})`}
                </h2>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="text-xs font-medium text-[#516446] hover:underline dark:text-[#879A78]"
                >
                  {isBn ? 'গল্পের লাইব্রেরি দেখুন' : 'Explore Story Library'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
                {savedStories.map(({ story, item }) => {
                  const attachedCount = getAttachedVoicesCount(story);

                  return (
                    <article
                      key={item.key}
                      className="paper-card group flex flex-col overflow-hidden rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#1E2620]"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#D4C3A3] bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18]">
                        {story.coverImage ? (
                          <img
                            src={story.coverImage}
                            alt={`Cover illustration for ${story.title}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div
                            className={`flex h-full w-full flex-col justify-between bg-gradient-to-br p-6 ${
                              STORY_PLATE_BG[story.hue ?? 'sage']
                            }`}
                          >
                            <span className="font-ui text-[11px] font-semibold tracking-wider text-[#645847] uppercase dark:text-[#B8AC96]">
                              {story.vibe || 'Storyboard'}
                            </span>
                            <div>
                              <p className="font-display text-2xl leading-tight text-[#244B37] dark:text-[#F0E5C9]">
                                {story.title}
                              </p>
                              <p className="font-prose mt-1 line-clamp-2 text-xs text-[#645847] dark:text-[#DED2B8]">
                                {story.subtitle}
                              </p>
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${story.title} from wishlist`}
                          className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#B18A52] shadow-sm transition-transform hover:scale-105 dark:bg-[#161C18]/95 dark:text-[#C99F61]"
                        >
                          <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <p className="font-ui flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#736553] dark:text-[#B8AC96]">
                            <span>{story.authorName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {story.chapters.length}{' '}
                              {story.chapters.length === 1 ? 'Chapter' : 'Chapters'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{story.ageRange}</span>
                            {attachedCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-semibold text-[#516446] dark:text-[#879A78]">
                                  <Volume2 className="h-3 w-3" aria-hidden="true" />
                                  {attachedCount} Audio
                                </span>
                              </>
                            )}
                          </p>

                          <h3 className="font-display mt-2 text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
                            {story.title}
                          </h3>
                          <p className="font-prose mt-2 line-clamp-2 text-sm leading-relaxed text-[#645847] dark:text-[#DED2B8]">
                            {story.description}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#D4C3A3] pt-4 dark:border-[#334137]">
                          <button
                            type="button"
                            onClick={() => onOpenStory(story.id)}
                            className="btn-organic inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F7EFE0] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                          >
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isBn ? 'গল্প পড়ুন ও শুনুন' : 'Read & Listen'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#645847] hover:text-[#9B442E] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96] dark:hover:text-[#F3B59B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isBn ? 'সরান' : 'Remove'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

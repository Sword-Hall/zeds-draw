import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Heart, Search, Share2, ShoppingBag, Sparkles, X } from 'lucide-react';
import { AppLocale, KolponaProduct, ProductDepartment } from '@/types/story';
import { formatBdt, KOLPONA_PRODUCTS } from '@/data/kolponaData';

interface KolponaShopProps {
  locale: AppLocale;
  initialDepartment?: ProductDepartment | 'all';
  initialProductId?: string;
  onClearInitialProduct?: () => void;
  onDepartmentChange?: (dept: ProductDepartment | 'all') => void;
  onAddToCart: (product: KolponaProduct, option: string, personalizationNote: string) => void;
  onOpenCustomOrder: (presetTheme?: string, productId?: string, department?: ProductDepartment) => void;
  onOpenStory?: (storyId: string) => void;
  isProductWishlisted: (productId: string) => boolean;
  onToggleProductWishlist: (
    product: KolponaProduct,
    selectedOption?: string,
    personalizationNote?: string
  ) => void;
  onOpenWishlist?: () => void;
  wishlistCount?: number;
  onShareProduct?: (product: KolponaProduct) => void;
}

export function KolponaShop({
  locale,
  initialDepartment = 'all',
  initialProductId,
  onClearInitialProduct,
  onDepartmentChange,
  onAddToCart,
  onOpenCustomOrder,
  onOpenStory,
  isProductWishlisted,
  onToggleProductWishlist,
  onOpenWishlist,
  wishlistCount = 0,
  onShareProduct,
}: KolponaShopProps) {
  const isBn = locale === 'bn';
  const [department, setDepartment] = useState<ProductDepartment | 'all'>(initialDepartment);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<KolponaProduct | null>(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [personalizationNote, setPersonalizationNote] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    setDepartment(initialDepartment);
  }, [initialDepartment]);

  const handleSelectDepartmentTab = (nextDept: ProductDepartment | 'all') => {
    setDepartment(nextDept);
    onDepartmentChange?.(nextDept);
  };

  const openProductModal = (product: KolponaProduct) => {
    setSelectedProduct(product);
    const defaultOpt = isBn ? product.optionsBn[0] : product.optionsEn[0];
    setSelectedOption(defaultOpt || '');
    setPersonalizationNote('');
  };

  useEffect(() => {
    if (!initialProductId) return;
    const matched = KOLPONA_PRODUCTS.find((p) => p.id === initialProductId);
    if (matched) {
      setSelectedProduct(matched);
      const defaultOpt = isBn ? matched.optionsBn[0] : matched.optionsEn[0];
      setSelectedOption(defaultOpt || '');
      setPersonalizationNote('');
    }
  }, [initialProductId, isBn]);

  const closeProductModal = () => {
    setSelectedProduct(null);
    onClearInitialProduct?.();
  };

  const filteredProducts = useMemo(() => {
    return KOLPONA_PRODUCTS.filter((p) => {
      if (department !== 'all' && p.department !== department) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        p.nameEn.toLowerCase().includes(q) ||
        p.nameBn.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q) ||
        p.descriptionBn.toLowerCase().includes(q) ||
        (p.collectionName || '').toLowerCase().includes(q)
      );
    });
  }, [department, searchQuery]);

  const handleQuickAdd = (product: KolponaProduct) => {
    const defaultOpt = isBn ? product.optionsBn[0] : product.optionsEn[0];
    onAddToCart(product, defaultOpt || 'Standard', '');
    setJustAddedId(product.id);
    window.setTimeout(() => setJustAddedId(null), 1600);
  };

  const tabs: Array<{ id: ProductDepartment | 'all'; en: string; bn: string }> = [
    { id: 'all', en: 'All Works', bn: 'সব পণ্য' },
    { id: 'stories', en: 'Stories & Art', bn: 'গল্প ও ছবি' },
    { id: 'bamboo', en: 'Bamboo', bn: 'বাঁশের কাজ' },
    { id: 'woodcraft', en: 'Woodcraft', bn: 'কাঠের কাজ' },
    { id: 'gifts', en: 'Custom Gifts', bn: 'কাস্টম উপহার' },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="border-b border-[#D4C3A3] pb-8 dark:border-[#334137]">
        <p className="font-ui text-xs font-medium text-[#8B6735] dark:text-[#C99F61]">
          {isBn ? 'কাঠচড়কি শপ · সব দাম বাংলাদেশি টাকায় (BDT)' : 'Kathchorki Catalogue · Priced in BDT'}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1
              className={`text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'গল্প, বাঁশ আর কাঠের হাতে বানানো কাজ' : 'Handcrafted Works & Personal Editions'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#3B3328] sm:text-base dark:text-[#DED2B8]">
              {isBn
                ? 'প্রতিটি জিনিস আমরা স্টুডিওতে দেখে-শুনে তৈরি করি। নাম, ছোট্ট বার্তা বা অন্য মাপ চাইলে পণ্যের বিস্তারিত খুলে নোট লিখে দিন।'
                : 'Select any item to view materials, dimensions, care guide, and personalization options—or add directly to your order bag.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start">
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                className="btn-organic inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#3B3328] whitespace-nowrap shrink-0 hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
              >
                <Heart className="h-3.5 w-3.5 text-[#B18A52] dark:text-[#C99F61]" aria-hidden="true" />
                <span className="tabular-nums">
                  {isBn ? `পছন্দ (${wishlistCount})` : `Wishlist (${wishlistCount})`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenCustomOrder()}
              className="btn-organic inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#B18A52]/70 bg-[#F9F7F1] px-4 py-2 text-xs font-medium text-[#3B3328] whitespace-nowrap shrink-0 hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#B18A52] dark:text-[#C99F61]" aria-hidden="true" />
              <span>{isBn ? 'নিজের আইডিয়া মতো কিছু বানাতে চান?' : 'Need Something Custom?'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Product departments"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#D4C3A3] bg-[#F1ECE1]/60 p-1 dark:border-[#334137] dark:bg-[#1E2620]"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={department === tab.id}
              onClick={() => handleSelectDepartmentTab(tab.id)}
              className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                department === tab.id
                  ? 'bg-[#244B37] text-[#F0E5C9] shadow-xs dark:bg-[#879A78] dark:text-[#161C18]'
                  : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
              }`}
            >
              {isBn ? tab.bn : tab.en}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#645847] dark:text-[#B8AC96]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? 'কী খুঁজছেন? নাম লিখে খুঁজুন...' : 'Search bamboo, box, story...'}
            className="min-h-[40px] w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] pr-4 pl-9 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
          />
        </div>
      </section>

      {/* Product Grid */}
      <section className="mt-8">
        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D4C3A3] bg-[#F9F7F1] p-12 text-center dark:border-[#334137] dark:bg-[#1E2620]">
            <p className="font-display text-lg text-[#244B37] dark:text-[#F0E5C9]">
              {isBn ? 'এখনো কিছু পাওয়া যায়নি' : 'No matching creations found'}
            </p>
            <button
              type="button"
              onClick={() => {
                handleSelectDepartmentTab('all');
                setSearchQuery('');
              }}
              className="btn-organic mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#3B3328] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              {isBn ? 'সব পণ্য দেখুন' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const wishlisted = isProductWishlisted(product.id);
              return (
                <article
                  key={product.id}
                  className="paper-card group flex flex-col overflow-hidden rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#1E2620]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D4C3A3] bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18]">
                    <button
                      type="button"
                      onClick={() => openProductModal(product)}
                      className="h-full w-full text-left"
                    >
                      <img
                        src={product.image}
                        alt={isBn ? product.nameBn : product.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      {onShareProduct && (
                        <button
                          type="button"
                          onClick={() => onShareProduct(product)}
                          aria-label={`Share ${isBn ? product.nameBn : product.nameEn}`}
                          className="btn-organic inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4C3A3]/90 bg-[#FFFFFF]/90 text-[#645847] shadow-sm backdrop-blur-xs hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18]/85 dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
                        >
                          <Share2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleProductWishlist(product)}
                        aria-pressed={wishlisted}
                        aria-label={
                          wishlisted
                            ? `Remove ${isBn ? product.nameBn : product.nameEn} from wishlist`
                            : `Save ${isBn ? product.nameBn : product.nameEn} to wishlist`
                        }
                        className={`btn-organic inline-flex h-9 w-9 items-center justify-center rounded-lg border shadow-sm backdrop-blur-xs ${
                          wishlisted
                            ? 'border-[#B18A52] bg-[#FFFFFF]/95 text-[#B18A52] dark:border-[#C99F61] dark:bg-[#161C18]/95 dark:text-[#C99F61]'
                            : 'border-[#D4C3A3]/90 bg-[#FFFFFF]/90 text-[#645847] hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18]/85 dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="font-ui text-xs text-[#645847] dark:text-[#B8AC96]">
                        {product.collectionName || product.department}
                        <span className="mx-1.5 text-[#B18A52]" aria-hidden="true">·</span>
                        <span>{isBn ? product.leadTimeBn : product.leadTimeEn}</span>
                      </p>
                      <h2
                        className={`mt-2 text-lg font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                          isBn ? 'font-bengali' : 'font-display'
                        }`}
                      >
                        {isBn ? product.nameBn : product.nameEn}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#3B3328] dark:text-[#DED2B8]">
                        {isBn ? product.subtitleBn : product.subtitleEn}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#D4C3A3] pt-4 dark:border-[#334137]">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-ui text-base font-semibold text-[#3B3328] tabular-nums dark:text-[#F0E5C9]">
                          {product.isStartingPrice && (
                            <span className="mr-1 text-xs font-normal text-[#645847] dark:text-[#B8AC96]">
                              {isBn ? 'দাম শুরু' : 'From'}
                            </span>
                          )}
                          {formatBdt(product.priceBdt, locale)}
                        </p>
                        <span className="font-ui text-xs text-[#516446] dark:text-[#879A78]">
                          {product.availability === 'ready-stock'
                            ? isBn
                              ? 'স্টকে আছে'
                              : 'Ready to ship'
                            : isBn
                            ? 'অর্ডার পেলে বানানো হবে'
                            : 'Made to order'}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => openProductModal(product)}
                          className="btn-organic inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#3B3328] whitespace-nowrap hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                        >
                          {isBn ? 'বিস্তারিত দেখুন' : 'Details'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className="btn-organic inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#244B37] px-3 py-2 text-xs font-medium text-[#F0E5C9] whitespace-nowrap hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]"
                        >
                          {justAddedId === product.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isBn ? 'ব্যাগে যোগ হয়েছে' : 'Added'}</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isBn ? 'ব্যাগে রাখুন' : 'Add to Bag'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Product Detail Modal (PDP) */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="relative my-8 grid w-full max-w-[920px] grid-cols-1 overflow-hidden rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] shadow-2xl md:grid-cols-12 dark:border-[#334137] dark:bg-[#1E2620]">
            <button
              type="button"
              onClick={closeProductModal}
              aria-label="Close product details"
              className="btn-organic absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFFFFF]/90 text-[#3B3328] hover:bg-[#F1ECE1] dark:bg-[#161C18]/90 dark:text-[#F0E5C9]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-[#F1ECE1] md:col-span-6 dark:bg-[#161C18]">
              <img
                src={selectedProduct.image}
                alt={isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                referrerPolicy="no-referrer"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <p className="font-ui text-xs text-[#645847] dark:text-[#B8AC96]">
                  {selectedProduct.collectionName || selectedProduct.department}
                  <span className="mx-1.5 text-[#B18A52]" aria-hidden="true">·</span>
                  <span>
                    {selectedProduct.availability === 'ready-stock'
                      ? isBn
                        ? 'রেডি স্টক'
                        : 'In Stock'
                      : isBn
                      ? 'অর্ডার পেলে বানানো হবে'
                      : 'Made to Order'}
                  </span>
                </p>

                <h2
                  id="pdp-title"
                  className={`mt-2 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                </h2>

                <p className="font-ui mt-2 text-xl font-semibold text-[#8B6735] tabular-nums dark:text-[#C99F61]">
                  {selectedProduct.isStartingPrice && (
                    <span className="mr-1.5 text-xs font-normal text-[#645847] dark:text-[#B8AC96]">
                      {isBn ? 'দাম শুরু' : 'Starting from'}
                    </span>
                  )}
                  {formatBdt(selectedProduct.priceBdt, locale)}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-[#3B3328] dark:text-[#DED2B8]">
                  {isBn ? selectedProduct.descriptionBn : selectedProduct.descriptionEn}
                </p>

                <dl className="mt-5 space-y-2 border-t border-b border-[#D4C3A3] py-4 text-xs dark:border-[#334137]">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#645847] dark:text-[#B8AC96]">{isBn ? 'উপাদান' : 'Materials'}</dt>
                    <dd className="text-right font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                      {isBn ? selectedProduct.materialsBn : selectedProduct.materialsEn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#645847] dark:text-[#B8AC96]">{isBn ? 'মাপ ও ওজন' : 'Dimensions'}</dt>
                    <dd className="text-right font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                      {isBn ? selectedProduct.dimensionsBn : selectedProduct.dimensionsEn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#645847] dark:text-[#B8AC96]">{isBn ? 'তৈরি হতে সময়' : 'Lead time'}</dt>
                    <dd className="text-right font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                      {isBn ? selectedProduct.leadTimeBn : selectedProduct.leadTimeEn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#645847] dark:text-[#B8AC96]">{isBn ? 'যত্ন' : 'Care'}</dt>
                    <dd className="text-right text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? selectedProduct.careBn : selectedProduct.careEn}
                    </dd>
                  </div>
                </dl>

                {/* Options */}
                <div className="mt-4">
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]">
                    {isBn ? 'ডিজাইন বা ফিনিশ বেছে নিন' : 'Choose Variant / Finish'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(isBn ? selectedProduct.optionsBn : selectedProduct.optionsEn).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOption(opt)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selectedOption === opt
                            ? 'border-[#244B37] bg-[#244B37]/10 text-[#244B37] dark:border-[#879A78] dark:bg-[#879A78]/15 dark:text-[#F0E5C9]'
                            : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#645847] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#DED2B8]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="pdp-note"
                    className="font-ui mb-1.5 block text-xs font-medium text-[#3B3328] dark:text-[#DED2B8]"
                  >
                    {isBn
                      ? 'নাম, তারিখ বা নিজের মতো কিছু লিখতে চান? (ইচ্ছা হলে)'
                      : 'Personalization: Name, Date or Dedication (Optional)'}
                  </label>
                  <input
                    id="pdp-note"
                    type="text"
                    value={personalizationNote}
                    onChange={(e) => setPersonalizationNote(e.target.value)}
                    placeholder={
                      isBn
                        ? 'যেমন: রায়ান · জন্মদিন · ভালোবাসায় আম্মু-আব্বু'
                        : 'e.g., Name to engrave, dedication line, preferred color...'
                    }
                    className="min-h-[40px] w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#3B3328] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(selectedProduct, selectedOption, personalizationNote.trim());
                    closeProductModal();
                  }}
                  className="btn-organic inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#244B37] px-5 py-2.5 text-sm font-medium text-[#F0E5C9] whitespace-nowrap hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>{isBn ? 'অর্ডার ব্যাগে রাখুন' : 'Add to Order Bag'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onToggleProductWishlist(
                      selectedProduct,
                      selectedOption,
                      personalizationNote.trim()
                    )
                  }
                  aria-pressed={isProductWishlisted(selectedProduct.id)}
                  className={`btn-organic inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-medium whitespace-nowrap ${
                    isProductWishlisted(selectedProduct.id)
                      ? 'border-[#B18A52] bg-[#B18A52]/15 text-[#8B6735] dark:border-[#C99F61] dark:text-[#C99F61]'
                      : 'border-[#D4C3A3] bg-[#FFFFFF] text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      isProductWishlisted(selectedProduct.id) ? 'fill-current' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {isProductWishlisted(selectedProduct.id)
                      ? isBn
                        ? 'পছন্দের তালিকায় আছে'
                        : 'Saved'
                      : isBn
                      ? 'পছন্দের তালিকায় রাখুন'
                      : 'Save'}
                  </span>
                </button>

                {onShareProduct && (
                  <button
                    type="button"
                    onClick={() => onShareProduct(selectedProduct)}
                    className="btn-organic inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium text-[#3B3328] whitespace-nowrap hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                  >
                    <Share2 className="h-4 w-4 text-[#244B37] dark:text-[#879A78]" aria-hidden="true" />
                    <span>{isBn ? 'শেয়ার করুন' : 'Share'}</span>
                  </button>
                )}

                {selectedProduct.linkedStoryId && onOpenStory && (
                  <button
                    type="button"
                    onClick={() => {
                      const sid = selectedProduct.linkedStoryId!;
                      closeProductModal();
                      onOpenStory(sid);
                    }}
                    className="btn-organic inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#879A78] px-4 py-2.5 text-xs font-medium text-[#244B37] hover:bg-[#879A78]/15 dark:text-[#879A78]"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>{isBn ? 'নমুনা গল্প পড়ুন' : 'Preview Digital Story'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const name = isBn ? selectedProduct.nameBn : selectedProduct.nameEn;
                    const pid = selectedProduct.id;
                    const dept = selectedProduct.department;
                    closeProductModal();
                    onOpenCustomOrder(name, pid, dept);
                  }}
                  className="btn-organic inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                >
                  <span>{isBn ? 'অর্ডার দিন / দাম জেনে নিন' : 'Order Portal / Quote'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

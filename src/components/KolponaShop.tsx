import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Heart, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { AppLocale, KolponaProduct, ProductDepartment } from '@/types/story';
import { formatBdt, KOLPONA_PRODUCTS } from '@/data/kolponaData';

interface KolponaShopProps {
  locale: AppLocale;
  initialDepartment?: ProductDepartment | 'all';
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
}

export function KolponaShop({
  locale,
  initialDepartment = 'all',
  onDepartmentChange,
  onAddToCart,
  onOpenCustomOrder,
  onOpenStory,
  isProductWishlisted,
  onToggleProductWishlist,
  onOpenWishlist,
  wishlistCount = 0,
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
      <section className="border-b border-[#DDD0BC] pb-8 dark:border-[#3B2E26]">
        <p className="font-ui text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
          {isBn ? 'কল্পনা ক্যাটালগ · মূল্য বাংলাদেশি টাকায় (BDT)' : 'Kolpona Catalogue · Priced in BDT'}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1
              className={`text-3xl font-normal text-[#2C1F18] sm:text-4xl dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'গল্প, বাঁশ ও কাঠের তৈরি পণ্য' : 'Handcrafted Works & Personal Editions'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5E4A3E] sm:text-base dark:text-[#D7C8B5]">
              {isBn
                ? 'প্রতিটি পণ্য স্টুডিওতে পরীক্ষা করা। নাম খোদাই, বিশেষ শুভেচ্ছা বা ভিন্ন মাপের জন্য বিস্তারিত পেজে গিয়ে নোট যোগ করুন।'
                : 'Select any item to view materials, dimensions, care guide, and personalization options—or add directly to your order bag.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start">
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBBBA3] bg-[#FFFDF9] px-4 py-2 text-xs font-medium text-[#49372D] whitespace-nowrap shrink-0 hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
              >
                <Heart className="h-3.5 w-3.5 text-[#A95F43] dark:text-[#D6AD68]" aria-hidden="true" />
                <span className="tabular-nums">
                  {isBn ? `পছন্দ (${wishlistCount})` : `Wishlist (${wishlistCount})`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenCustomOrder()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBBBA3] bg-[#FAF5EC] px-4 py-2 text-xs font-medium text-[#49372D] whitespace-nowrap shrink-0 hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#251D18] dark:text-[#F4EBDD]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#A95F43] dark:text-[#D6AD68]" aria-hidden="true" />
              <span>{isBn ? 'নিজের মতো করে তৈরি করান' : 'Need Something Custom?'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Product departments"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#DDD0BC] bg-[#EFE3D0]/70 p-1 dark:border-[#3B2E26] dark:bg-[#251D18]"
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
                  ? 'bg-[#FFFDF9] text-[#2C1F18] shadow-xs dark:bg-[#1B1512] dark:text-[#F4EBDD]'
                  : 'text-[#5E4A3E] hover:text-[#2C1F18] dark:text-[#C5B4A0] dark:hover:text-[#F4EBDD]'
              }`}
            >
              {isBn ? tab.bn : tab.en}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6E5A4F]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? 'পণ্য বা সংগ্রহ খুঁজুন...' : 'Search bamboo, box, story...'}
            className="min-h-[40px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] pr-4 pl-9 text-sm text-[#2C1F18] placeholder:text-[#8A7568] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#251D18] dark:text-[#F4EBDD]"
          />
        </div>
      </section>

      {/* Product Grid */}
      <section className="mt-8">
        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDD0BC] bg-[#FAF5EC] p-12 text-center dark:border-[#3B2E26] dark:bg-[#251D18]">
            <p className="font-display text-lg text-[#2C1F18] dark:text-[#F4EBDD]">
              {isBn ? 'কোনো পণ্য পাওয়া যায়নি' : 'No matching creations found'}
            </p>
            <button
              type="button"
              onClick={() => {
                handleSelectDepartmentTab('all');
                setSearchQuery('');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-[#CBBBA3] px-4 py-2 text-xs font-medium text-[#49372D] dark:border-[#3B2E26] dark:text-[#F4EBDD]"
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
                  className="flex flex-col overflow-hidden rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#3B2E26] dark:bg-[#251D18]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#DDD0BC] bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512]">
                    <button
                      type="button"
                      onClick={() => openProductModal(product)}
                      className="h-full w-full text-left"
                    >
                      <img
                        src={product.image}
                        alt={isBn ? product.nameBn : product.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleProductWishlist(product)}
                      aria-pressed={wishlisted}
                      aria-label={
                        wishlisted
                          ? `Remove ${isBn ? product.nameBn : product.nameEn} from wishlist`
                          : `Save ${isBn ? product.nameBn : product.nameEn} to wishlist`
                      }
                      className={`absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-xs transition-all hover:scale-105 ${
                        wishlisted
                          ? 'border-[#A95F43]/30 bg-[#FFFDF9]/95 text-[#A95F43] dark:border-[#D6AD68]/40 dark:bg-[#1B1512]/95 dark:text-[#D6AD68]'
                          : 'border-[#DDD0BC]/80 bg-[#FFFDF9]/90 text-[#5E4A3E] hover:text-[#A95F43] dark:border-[#3B2E26] dark:bg-[#1B1512]/85 dark:text-[#C5B4A0] dark:hover:text-[#D6AD68]'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="font-ui text-xs text-[#6E5A4F] dark:text-[#B9A795]">
                      {product.collectionName || product.department}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{isBn ? product.leadTimeBn : product.leadTimeEn}</span>
                    </p>
                    <h2
                      className={`mt-2 text-lg font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                        isBn ? 'font-bengali' : 'font-display'
                      }`}
                    >
                      {isBn ? product.nameBn : product.nameEn}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
                      {isBn ? product.subtitleBn : product.subtitleEn}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#DDD0BC] pt-4 dark:border-[#3B2E26]">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-ui text-base font-semibold text-[#2C1F18] tabular-nums dark:text-[#F4EBDD]">
                        {product.isStartingPrice && (
                          <span className="mr-1 text-xs font-normal text-[#6E5A4F] dark:text-[#B9A795]">
                            {isBn ? 'শুরু' : 'From'}
                          </span>
                        )}
                        {formatBdt(product.priceBdt, locale)}
                      </p>
                      <span className="font-ui text-xs text-[#64765B] dark:text-[#9BB090]">
                        {product.availability === 'ready-stock'
                          ? isBn
                            ? 'স্টকে প্রস্তুত'
                            : 'Ready to ship'
                          : isBn
                          ? 'অর্ডারে তৈরি'
                          : 'Made to order'}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openProductModal(product)}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg border border-[#CBBBA3] bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#49372D] whitespace-nowrap transition-colors hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                      >
                        {isBn ? 'বিস্তারিত দেখুন' : 'Details'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#A95F43] px-3 py-2 text-xs font-medium text-[#FFFDF9] whitespace-nowrap transition-colors hover:bg-[#8E4C34]"
                      >
                        {justAddedId === product.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isBn ? 'যোগ হয়েছে' : 'Added'}</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isBn ? 'ব্যাগে যোগ করুন' : 'Add to Bag'}</span>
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
          <div className="relative my-8 grid w-full max-w-[920px] grid-cols-1 overflow-hidden rounded-2xl border border-[#DDD0BC] bg-[#FAF5EC] shadow-2xl md:grid-cols-12 dark:border-[#3B2E26] dark:bg-[#251D18]">
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
              className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFFDF9]/90 text-[#49372D] hover:bg-[#EFE3D0] dark:bg-[#1B1512]/90 dark:text-[#F4EBDD]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-[#EFE3D0] md:col-span-6 dark:bg-[#1B1512]">
              <img
                src={selectedProduct.image}
                alt={isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                referrerPolicy="no-referrer"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <p className="font-ui text-xs text-[#6E5A4F] dark:text-[#B9A795]">
                  {selectedProduct.collectionName || selectedProduct.department}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>
                    {selectedProduct.availability === 'ready-stock'
                      ? isBn
                        ? 'রেডি স্টক'
                        : 'In Stock'
                      : isBn
                      ? 'অর্ডারে তৈরি'
                      : 'Made to Order'}
                  </span>
                </p>

                <h2
                  id="pdp-title"
                  className={`mt-2 text-2xl font-normal text-[#2C1F18] dark:text-[#F4EBDD] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? selectedProduct.nameBn : selectedProduct.nameEn}
                </h2>

                <p className="font-ui mt-2 text-xl font-semibold text-[#A95F43] tabular-nums dark:text-[#D6AD68]">
                  {selectedProduct.isStartingPrice && (
                    <span className="mr-1.5 text-xs font-normal text-[#6E5A4F] dark:text-[#B9A795]">
                      {isBn ? 'শুরু' : 'Starting from'}
                    </span>
                  )}
                  {formatBdt(selectedProduct.priceBdt, locale)}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
                  {isBn ? selectedProduct.descriptionBn : selectedProduct.descriptionEn}
                </p>

                <dl className="mt-5 space-y-2 border-t border-b border-[#DDD0BC] py-4 text-xs dark:border-[#3B2E26]">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#6E5A4F] dark:text-[#B9A795]">{isBn ? 'উপাদান' : 'Materials'}</dt>
                    <dd className="text-right font-medium text-[#2C1F18] dark:text-[#F4EBDD]">
                      {isBn ? selectedProduct.materialsBn : selectedProduct.materialsEn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#6E5A4F] dark:text-[#B9A795]">{isBn ? 'মাপ ও ওজন' : 'Dimensions'}</dt>
                    <dd className="text-right font-medium text-[#2C1F18] dark:text-[#F4EBDD]">
                      {isBn ? selectedProduct.dimensionsBn : selectedProduct.dimensionsEn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#6E5A4F] dark:text-[#B9A795]">{isBn ? 'প্রস্তুত সময়' : 'Lead time'}</dt>
                    <dd className="text-right font-medium text-[#2C1F18] dark:text-[#F4EBDD]">
                      {isBn ? selectedProduct.leadTimeBn : selectedProduct.leadTimeEn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#6E5A4F] dark:text-[#B9A795]">{isBn ? 'যত্ন' : 'Care'}</dt>
                    <dd className="text-right text-[#5E4A3E] dark:text-[#D7C8B5]">
                      {isBn ? selectedProduct.careBn : selectedProduct.careEn}
                    </dd>
                  </div>
                </dl>

                {/* Options */}
                <div className="mt-4">
                  <label className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]">
                    {isBn ? 'সংস্করণ / ফিনিশ বেছে নিন' : 'Choose Variant / Finish'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(isBn ? selectedProduct.optionsBn : selectedProduct.optionsEn).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOption(opt)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selectedOption === opt
                            ? 'border-[#A95F43] bg-[#A95F43]/10 text-[#A95F43] dark:border-[#D6AD68] dark:text-[#D6AD68]'
                            : 'border-[#DDD0BC] bg-[#FFFDF9] text-[#5E4A3E] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#D7C8B5]'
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
                    className="font-ui mb-1.5 block text-xs font-medium text-[#49372D] dark:text-[#E7D8C5]"
                  >
                    {isBn
                      ? 'ব্যক্তিগত নাম, তারিখ বা লেখা (ঐচ্ছিক)'
                      : 'Personalization: Name, Date or Dedication (Optional)'}
                  </label>
                  <input
                    id="pdp-note"
                    type="text"
                    value={personalizationNote}
                    onChange={(e) => setPersonalizationNote(e.target.value)}
                    placeholder={
                      isBn
                        ? 'যেমন: রায়ান · জন্মদিন ২০২৬ · ভালোবাসায় আম্মু-আব্বু'
                        : 'e.g., Name to engrave, dedication line, preferred color...'
                    }
                    className="min-h-[40px] w-full rounded-lg border border-[#DDD0BC] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2C1F18] focus:border-[#A95F43] focus:outline-none dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(selectedProduct, selectedOption, personalizationNote.trim());
                    setSelectedProduct(null);
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#A95F43] px-5 py-2.5 text-sm font-medium text-[#FFFDF9] whitespace-nowrap transition-colors hover:bg-[#8E4C34]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>{isBn ? 'অর্ডার ব্যাগে যোগ করুন' : 'Add to Order Bag'}</span>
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
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    isProductWishlisted(selectedProduct.id)
                      ? 'border-[#A95F43] bg-[#A95F43]/10 text-[#A95F43] dark:border-[#D6AD68] dark:text-[#D6AD68]'
                      : 'border-[#CBBBA3] bg-[#FFFDF9] text-[#49372D] hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]'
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
                        ? 'পছন্দে আছে'
                        : 'Saved'
                      : isBn
                      ? 'পছন্দে রাখুন'
                      : 'Save'}
                  </span>
                </button>

                {selectedProduct.linkedStoryId && onOpenStory && (
                  <button
                    type="button"
                    onClick={() => {
                      const sid = selectedProduct.linkedStoryId!;
                      setSelectedProduct(null);
                      onOpenStory(sid);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#64765B] px-4 py-2.5 text-xs font-medium text-[#64765B] hover:bg-[#64765B]/10 dark:text-[#9BB090]"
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
                    setSelectedProduct(null);
                    onOpenCustomOrder(name, pid, dept);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#CBBBA3] px-4 py-2.5 text-xs font-medium text-[#49372D] hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:text-[#F4EBDD]"
                >
                  <span>{isBn ? 'অর্ডার পোর্টাল / কোটেশন' : 'Order Portal / Quote'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

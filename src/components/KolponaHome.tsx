import { ArrowRight, BookOpen, Heart, Share2, Sparkles } from 'lucide-react';
import { AppLocale, KolponaProduct, ProductDepartment } from '@/types/story';
import {
  formatBdt,
  KOLPONA_DEPARTMENTS,
  KOLPONA_IMAGES,
  KOLPONA_PRODUCTS,
} from '@/data/kolponaData';
import {
  BotanicalSketchHero,
  BotanicalSprigDivider,
  LiquidArtworkFrame,
  ParticlePortraitFrame,
} from '@/components/BotanicalEffects';

interface KolponaHomeProps {
  locale: AppLocale;
  onSelectDepartment: (dept: ProductDepartment) => void;
  onSelectProduct: (product: KolponaProduct) => void;
  onOpenCustomOrder: () => void;
  onOpenStories: () => void;
  isProductWishlisted: (productId: string) => boolean;
  onToggleProductWishlist: (product: KolponaProduct) => void;
  onShareProduct?: (product: KolponaProduct) => void;
}

export function KolponaHome({
  locale,
  onSelectDepartment,
  onSelectProduct,
  onOpenCustomOrder,
  onOpenStories,
  isProductWishlisted,
  onToggleProductWishlist,
  onShareProduct,
}: KolponaHomeProps) {
  const isBn = locale === 'bn';
  const featuredProducts = KOLPONA_PRODUCTS.slice(0, 6);
  const featuredPortrait =
    KOLPONA_PRODUCTS.find((p) => p.id === 'custom-family-portrait-print') ||
    KOLPONA_PRODUCTS[2];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Section 1: Botanical Storybook Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 pb-14 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <div className="flex items-end justify-between gap-4">
            <p className="font-ui text-xs font-medium tracking-wide text-[#244B37] dark:text-[#879A78]">
              {isBn ? (
                <>
                  কাঠচড়কি ·{' '}
                  <a
                    href="https://swordhall.tech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:hover:text-[#F0E5C9]"
                  >
                    সোর্ড হল
                  </a>
                  -এর একটি সৃজনশীল স্টুডিও
                </>
              ) : (
                <>
                  কাঠচড়কি · An independent creative studio by{' '}
                  <a
                    href="https://swordhall.tech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:hover:text-[#F0E5C9]"
                  >
                    Sword Hall
                  </a>
                </>
              )}
            </p>
            <BotanicalSketchHero className="hidden h-16 w-44 shrink-0 sm:block" />
          </div>

          <h1
            className={`mt-4 text-4xl leading-[1.12] font-normal tracking-tight text-balance text-[#244B37] sm:text-5xl dark:text-[#F0E5C9] ${
              isBn ? 'font-bengali' : 'font-display'
            }`}
          >
            {isBn
              ? 'মাথায় একটা সুন্দর আইডিয়া এসেছে? সেটাকে বাস্তব রূপ দিতে আমরা আছি।'
              : 'Some ideas deserve to become real.'}
          </h1>

          <p
            className={`mt-5 max-w-xl text-base leading-relaxed text-[#3B3328] sm:text-lg dark:text-[#DED2B8] ${
              isBn ? 'font-bengali' : 'font-prose'
            }`}
          >
            {isBn
              ? 'কাস্টম গল্পের বই, জলরঙের ছবি, হাতে বোনা বাঁশের ল্যাম্প আর খোদাই করা কাঠের উপহার—সবই যত্ন করে বাংলাদেশে বানানো।'
              : 'Personal stories, thoughtful illustrations, hand-woven bamboo lighting, and carved wooden keepsakes—made from imagination and crafted with care in Bangladesh.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onSelectDepartment('stories')}
              className="btn-organic inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#244B37] px-6 py-2.5 text-sm font-medium text-[#F0E5C9] whitespace-nowrap shrink-0 hover:bg-[#1B3A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244B37] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]"
            >
              <span>{isBn ? 'আমাদের কাজগুলো দেখুন' : 'Explore Collection'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenCustomOrder}
              className="btn-organic inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#B18A52]/70 bg-[#F9F7F1] px-5 py-2.5 text-sm font-medium text-[#3B3328] whitespace-nowrap shrink-0 hover:bg-[#F1ECE1] dark:border-[#C99F61]/50 dark:bg-[#1E2620] dark:text-[#F0E5C9] dark:hover:bg-[#27322A]"
            >
              <Sparkles className="h-4 w-4 text-[#B18A52] dark:text-[#C99F61]" aria-hidden="true" />
              <span>{isBn ? 'নিজের মতো কিছু বানাতে অর্ডার দিন' : 'Request Custom Creation'}</span>
            </button>
          </div>

          <p className="font-ui mt-6 text-xs text-[#645847] dark:text-[#B8AC96]">
            {isBn
              ? 'গল্প · ছবি · বাঁশের কাজ · কাঠের কাজ · কাস্টম গিফট · বিকাশ, নগদ ও ক্যাশ অন ডেলিভারি'
              : 'Stories · Art · Bamboo · Wood · Custom Gifts · BDT pricing with bKash, Nagad & COD'}
          </p>
        </div>

        <div className="lg:col-span-6">
          <LiquidArtworkFrame className="h-full min-h-[300px] rounded-2xl border border-[#D4C3A3] bg-[#F1ECE1] shadow-sm dark:border-[#334137] dark:bg-[#1E2620]">
            <img
              src={KOLPONA_IMAGES.heroStudio}
              alt={
                isBn
                  ? 'কাঠচড়কি স্টুডিওর হাতে আঁকা গল্পের বই, বাঁশের ল্যাম্প আর কাঠের স্মৃতির বাক্স'
                  : 'Kathchorki creative studio desk with watercolor storybook, woven bamboo lamp, and engraved wooden box'
              }
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </LiquidArtworkFrame>
        </div>
      </section>

      <BotanicalSprigDivider />

      {/* Section 2: Four Creative Departments */}
      <section className="py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-ui text-xs font-medium text-[#516446] dark:text-[#879A78]">
              {isBn ? 'আমাদের চারটি কালেকশন' : 'Four Craft & Story Departments'}
            </p>
            <h2
              className={`mt-2 text-2xl font-normal text-[#244B37] sm:text-3xl dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'গল্প, ছবি আর প্রাকৃতিক উপকরণে হাতে বানানো কাজ' : 'Where illustration meets handmade craft'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenStories}
            className="btn-organic inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#244B37] underline underline-offset-4 decoration-[#B18A52] hover:text-[#1B3A2A] dark:text-[#879A78]"
          >
            <BookOpen className="h-4 w-4 text-[#B18A52] dark:text-[#C99F61]" aria-hidden="true" />
            <span>{isBn ? 'গল্প পড়ুন, অডিওতে শুনুন' : 'Open Interactive Story & Audio Reader'}</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {KOLPONA_DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => onSelectDepartment(dept.id)}
              className="paper-card group flex flex-col overflow-hidden rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] text-left dark:border-[#334137] dark:bg-[#1E2620]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#D4C3A3] bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18]">
                <img
                  src={dept.image}
                  alt={isBn ? dept.titleBn : dept.titleEn}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-ui text-xs font-medium text-[#8B6735] tabular-nums dark:text-[#C99F61]">
                  {dept.index}
                </p>
                <h3
                  className={`mt-1 text-lg font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? dept.titleBn : dept.titleEn}
                </h3>
                <p
                  className={`mt-2 flex-1 text-sm leading-relaxed text-[#3B3328] dark:text-[#DED2B8] ${
                    isBn ? 'font-bengali' : 'font-ui'
                  }`}
                >
                  {isBn ? dept.summaryBn : dept.summaryEn}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#244B37] dark:text-[#879A78]">
                  <span>{isBn ? 'কাজগুলো দেখুন' : 'Browse works'}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#B18A52]" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <BotanicalSprigDivider />

      {/* Section 3: Signature Collection Grid */}
      <section className="py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-ui text-xs font-medium text-[#516446] dark:text-[#879A78]">
              {isBn ? 'কাঠচড়কির পছন্দের কাজ' : 'Signature Creations'}
            </p>
            <h2
              className={`mt-2 text-2xl font-normal text-[#244B37] sm:text-3xl dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn
                ? 'স্মৃতির বাক্স, বাঁশের আলো, আমার গল্প আর ছোট পৃথিবী'
                : 'Smritir Baksho, Alo, Amar Golpo & Chhoto Prithibi'}
            </h2>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => {
            const wishlisted = isProductWishlisted(product.id);
            return (
              <article
                key={product.id}
                className="paper-card group flex flex-col overflow-hidden rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] dark:border-[#334137] dark:bg-[#1E2620]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D4C3A3] bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18]">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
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
                      <span>
                        {product.availability === 'ready-stock'
                          ? isBn
                            ? 'স্টকে আছে'
                            : 'In Stock'
                          : isBn
                          ? 'অর্ডার পেলে বানানো হবে'
                          : 'Made to Order'}
                      </span>
                    </p>
                    <h3
                      className={`mt-2 text-lg font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                        isBn ? 'font-bengali' : 'font-display'
                      }`}
                    >
                      {isBn ? product.nameBn : product.nameEn}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-[#3B3328] dark:text-[#DED2B8]">
                      {isBn ? product.subtitleBn : product.subtitleEn}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#D4C3A3] pt-4 dark:border-[#334137]">
                    <div>
                      <p className="font-ui text-base font-semibold text-[#3B3328] tabular-nums dark:text-[#F0E5C9]">
                        {product.isStartingPrice && (
                          <span className="mr-1 text-xs font-normal text-[#645847] dark:text-[#B8AC96]">
                            {isBn ? 'শুরু' : 'From'}
                          </span>
                        )}
                        {formatBdt(product.priceBdt, locale)}
                      </p>
                      <p className="font-ui text-xs text-[#645847] dark:text-[#B8AC96]">
                        {isBn ? product.leadTimeBn : product.leadTimeEn}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="btn-organic inline-flex min-h-[40px] items-center rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F0E5C9] whitespace-nowrap shrink-0 hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]"
                    >
                      {isBn ? 'বিস্তারিত দেখুন, অর্ডার দিন' : 'View & Order'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Special Featured Artwork Spotlight with Particle Dissolve */}
        <div className="paper-card mt-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] lg:grid-cols-12 dark:border-[#334137] dark:bg-[#1E2620]">
          <ParticlePortraitFrame
            src={featuredPortrait.image}
            alt={isBn ? featuredPortrait.nameBn : featuredPortrait.nameEn}
            className="aspect-[16/10] w-full border-b border-[#D4C3A3] bg-[#F1ECE1] lg:col-span-5 lg:aspect-auto lg:border-r lg:border-b-0 dark:border-[#334137] dark:bg-[#161C18]"
          />
          <div className="flex flex-col justify-center p-7 sm:p-9 lg:col-span-7">
            <p className="font-ui text-xs font-medium text-[#8B6735] dark:text-[#C99F61]">
              {isBn ? 'স্টুডিওর বিশেষ পোর্ট্রেট' : 'Featured Sketchbook Portrait'}
            </p>
            <h3
              className={`mt-2 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? featuredPortrait.nameBn : featuredPortrait.nameEn}
            </h3>
            <p className="font-prose mt-3 text-sm leading-relaxed text-[#3B3328] dark:text-[#DED2B8]">
              {isBn ? featuredPortrait.descriptionBn : featuredPortrait.descriptionEn}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectProduct(featuredPortrait)}
                className="btn-organic inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F0E5C9] hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]"
              >
                <span>{isBn ? 'পোর্ট্রেটটা দেখুন' : 'Explore Portrait Edition'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {onShareProduct && (
                <button
                  type="button"
                  onClick={() => onShareProduct(featuredPortrait)}
                  className="btn-organic inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#244B37] dark:text-[#879A78]" aria-hidden="true" />
                  <span>{isBn ? 'শেয়ার' : 'Share'}</span>
                </button>
              )}
              <span className="font-ui text-xs text-[#645847] tabular-nums dark:text-[#B8AC96]">
                {formatBdt(featuredPortrait.priceBdt, locale)} ·{' '}
                {isBn ? featuredPortrait.leadTimeBn : featuredPortrait.leadTimeEn}
              </span>
            </div>
          </div>
        </div>
      </section>

      <BotanicalSprigDivider />

      {/* Section 4: Dual Studio Advantage (Illustration + Physical Craft + Preserved Story Reader) */}
      <section className="py-14">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-8 sm:p-10 lg:grid-cols-12 dark:border-[#334137] dark:bg-[#1E2620]">
          <div className="lg:col-span-7">
            <p className="font-ui text-xs font-medium text-[#516446] dark:text-[#879A78]">
              {isBn ? 'কেন কাঠচড়কি অনন্য' : 'The Kathchorki Advantage'}
            </p>
            <h2
              className={`mt-2 text-2xl font-normal text-[#244B37] sm:text-3xl dark:text-[#F0E5C9] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn
                ? 'গল্পও থাক, হাতে বানানো স্মৃতিও থাক'
                : 'Personal stories you can read aloud—and hold in your hands'}
            </h2>
            <p
              className={`mt-4 max-w-2xl text-sm leading-relaxed text-[#3B3328] sm:text-base dark:text-[#DED2B8] ${
                isBn ? 'font-bengali' : 'font-prose'
              }`}
            >
              {isBn
                ? 'শুরুটা হয়েছিল শিশুদের গল্পের বই আর অডিও গল্প দিয়ে। এখন সেই গল্পের পাশাপাশি আমরা বানাই কাঠের স্মৃতির বাক্স, বাঁশের ল্যাম্প আর প্রিয়জনকে দেওয়ার মতো বিশেষ উপহার।'
                : 'Born from our illustrated storytelling and audio studio (Zed’s Draw), Kolpona brings illustration together with real bamboo and wood craftmakers—so your family’s story can live both in our interactive audio reader and as a handmade heirloom.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenStories}
                className="btn-organic inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-sm font-medium text-[#F0E5C9] whitespace-nowrap shrink-0 hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5B43]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{isBn ? 'গল্প পড়তে চলে যান' : 'Read Illustrated Stories'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenCustomOrder}
                className="btn-organic inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#B18A52]/70 bg-[#FFFFFF] px-5 py-2 text-sm font-medium text-[#3B3328] whitespace-nowrap shrink-0 hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:hover:bg-[#27322A]"
              >
                <span>{isBn ? 'আপনার আইডিয়া জানান' : 'Share Your Gift Idea'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-[#D4C3A3] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 dark:border-[#334137]">
            <div>
              <p className="font-ui text-xs font-medium text-[#8B6735] dark:text-[#C99F61]">
                {isBn ? 'অর্ডার ও ডেলিভারি' : 'Ordering Across Bangladesh'}
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-[#3B3328] dark:text-[#DED2B8]">
                <li>
                  {isBn
                    ? '· বিকাশ, নগদ, ব্যাংক ট্রান্সফার আর ক্যাশ অন ডেলিভারি—সবই আছে'
                    : '· bKash, Nagad, Bank Transfer & Cash on Delivery (ready items)'}
                </li>
                <li>
                  {isBn
                    ? '· ঢাকার ভেতরে ডেলিভারি ৳৮০, ঢাকার বাইরে ৳১৫০ (৳৩,৫০০ বা বেশি অর্ডারে ডেলিভারি ফ্রি)'
                    : '· Dhaka delivery ৳80 · Nationwide ৳150 (Free above ৳3,500)'}
                </li>
                <li>
                  {isBn
                    ? '· কাস্টম কাজ শুরু করার আগে ডিজাইন আর খরচ ঠিক করে ৫০% অগ্রিম দিতে হবে'
                    : '· Custom work follows feasibility check, quote & design approval'}
                </li>
              </ul>
            </div>
            <p className="font-ui text-xs text-[#645847] dark:text-[#B8AC96]">
              {isBn ? (
                <>
                  মূল প্রতিষ্ঠান:{' '}
                  <a
                    href="https://swordhall.tech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#244B37] underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:text-[#F0E5C9]"
                  >
                    সোর্ড হল (swordhall.tech)
                  </a>{' '}
                  · kathchorki.swordhall.tech
                </>
              ) : (
                <>
                  Parent studio:{' '}
                  <a
                    href="https://swordhall.tech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#244B37] underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:text-[#F0E5C9]"
                  >
                    Sword Hall (swordhall.tech)
                  </a>{' '}
                  · kathchorki.swordhall.tech
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

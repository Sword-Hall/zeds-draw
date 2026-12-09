import { ArrowRight, BookOpen, Heart, Sparkles } from 'lucide-react';
import { AppLocale, KolponaProduct, ProductDepartment } from '@/types/story';
import {
  formatBdt,
  KOLPONA_DEPARTMENTS,
  KOLPONA_IMAGES,
  KOLPONA_PRODUCTS,
} from '@/data/kolponaData';

interface KolponaHomeProps {
  locale: AppLocale;
  onSelectDepartment: (dept: ProductDepartment) => void;
  onSelectProduct: (product: KolponaProduct) => void;
  onOpenCustomOrder: () => void;
  onOpenStories: () => void;
  isProductWishlisted: (productId: string) => boolean;
  onToggleProductWishlist: (product: KolponaProduct) => void;
}

export function KolponaHome({
  locale,
  onSelectDepartment,
  onSelectProduct,
  onOpenCustomOrder,
  onOpenStories,
  isProductWishlisted,
  onToggleProductWishlist,
}: KolponaHomeProps) {
  const isBn = locale === 'bn';
  const featuredProducts = KOLPONA_PRODUCTS.slice(0, 6);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Section 1: Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 border-b border-[#DDD0BC] pb-14 lg:grid-cols-12 dark:border-[#3B2E26]">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="font-ui text-xs font-medium tracking-wide text-[#A95F43] dark:text-[#D6AD68]">
            {isBn
              ? 'কল্পনা · সোর্ড হল-এর একটি সৃজনশীল স্টুডিও'
              : 'কল্পনা · An independent creative studio by Sword Hall'}
          </p>

          <h1
            className={`mt-4 text-4xl leading-[1.12] font-normal tracking-tight text-balance text-[#2C1F18] sm:text-5xl dark:text-[#F4EBDD] ${
              isBn ? 'font-bengali' : 'font-display'
            }`}
          >
            {isBn
              ? 'ভাবনা থেকে সৃষ্টি। কিছু ধারণা বাস্তব হওয়ার দাবি রাখে।'
              : 'Some ideas deserve to become real.'}
          </h1>

          <p
            className={`mt-5 max-w-xl text-base leading-relaxed text-[#5E4A3E] sm:text-lg dark:text-[#D7C8B5] ${
              isBn ? 'font-bengali' : 'font-prose'
            }`}
          >
            {isBn
              ? 'ব্যক্তিগতকৃত গল্পের বই, জলরঙের অলংকরণ, হাতে বোনা বাঁশের আলো এবং খোদাই করা কাঠের স্মারক—কল্পনা ও যত্নে বাংলাদেশে হাতে তৈরি।'
              : 'Personal stories, thoughtful illustrations, hand-woven bamboo lighting, and carved wooden keepsakes—made from imagination and crafted with care in Bangladesh.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onSelectDepartment('stories')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#A95F43] px-6 py-2.5 text-sm font-medium text-[#FFFDF9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#8E4C34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A95F43]"
            >
              <span>{isBn ? 'কল্পনা ঘুরে দেখুন' : 'Explore Collection'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenCustomOrder}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#CBBBA3] bg-[#FAF5EC] px-5 py-2.5 text-sm font-medium text-[#49372D] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#251D18] dark:text-[#F4EBDD] dark:hover:bg-[#312620]"
            >
              <Sparkles className="h-4 w-4 text-[#A95F43] dark:text-[#D6AD68]" aria-hidden="true" />
              <span>{isBn ? 'কাস্টম অর্ডার করুন' : 'Request Custom Creation'}</span>
            </button>
          </div>

          <p className="font-ui mt-6 text-xs text-[#6E5A4F] dark:text-[#B9A795]">
            {isBn
              ? 'গল্প · অলংকরণ · বাঁশ · কাঠ · কাস্টম উপহার · বিকাশ, নগদ ও ক্যাশ অন ডেলিভারি'
              : 'Stories · Art · Bamboo · Wood · Custom Gifts · BDT pricing with bKash, Nagad & COD'}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#DDD0BC] bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#251D18]">
            <img
              src={KOLPONA_IMAGES.heroStudio}
              alt={
                isBn
                  ? 'কল্পনা স্টুডিওর টেবিলে হাতে আঁকা গল্পের বই, বাঁশের ল্যাম্প ও কাঠের স্মৃতির বাক্স'
                  : 'Kolpona creative studio desk with watercolor storybook, woven bamboo lamp, and engraved wooden box'
              }
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Four Creative Departments */}
      <section className="border-b border-[#DDD0BC] py-14 dark:border-[#3B2E26]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-ui text-xs font-medium text-[#64765B] dark:text-[#9BB090]">
              {isBn ? 'চারটি সৃজনশীল বিভাগ' : 'Four Craft & Story Departments'}
            </p>
            <h2
              className={`mt-2 text-2xl font-normal text-[#2C1F18] sm:text-3xl dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn ? 'ছবি, গল্প আর প্রাকৃতিক উপাদানের মেলবন্ধন' : 'Where illustration meets handmade craft'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenStories}
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#A95F43] underline underline-offset-4 hover:text-[#8E4C34] dark:text-[#D6AD68]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? 'ডিজিটাল গল্প ও অডিও লাইব্রেরি পড়ুন' : 'Open Interactive Story & Audio Reader'}</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {KOLPONA_DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => onSelectDepartment(dept.id)}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] text-left transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#3B2E26] dark:bg-[#251D18]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#DDD0BC] bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512]">
                <img
                  src={dept.image}
                  alt={isBn ? dept.titleBn : dept.titleEn}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-ui text-xs text-[#6E5A4F] tabular-nums dark:text-[#B9A795]">
                  {dept.index}
                </p>
                <h3
                  className={`mt-1 text-lg font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                    isBn ? 'font-bengali' : 'font-display'
                  }`}
                >
                  {isBn ? dept.titleBn : dept.titleEn}
                </h3>
                <p
                  className={`mt-2 flex-1 text-sm leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5] ${
                    isBn ? 'font-bengali' : 'font-ui'
                  }`}
                >
                  {isBn ? dept.summaryBn : dept.summaryEn}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
                  <span>{isBn ? 'পণ্য দেখুন' : 'Browse works'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 3: Signature Collection Grid */}
      <section className="border-b border-[#DDD0BC] py-14 dark:border-[#3B2E26]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-ui text-xs font-medium text-[#64765B] dark:text-[#9BB090]">
              {isBn ? 'কল্পনার বিশেষ সংগ্রহ' : 'Signature Creations'}
            </p>
            <h2
              className={`mt-2 text-2xl font-normal text-[#2C1F18] sm:text-3xl dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn
                ? 'স্মৃতির বাক্স, আলো, আমার গল্প ও ছোট পৃথিবী'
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
                className="group flex flex-col overflow-hidden rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#3B2E26] dark:bg-[#251D18]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#DDD0BC] bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512]">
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
                    <span>
                      {product.availability === 'ready-stock'
                        ? isBn
                          ? 'স্টকে আছে'
                          : 'In Stock'
                        : isBn
                        ? 'অর্ডারে তৈরি'
                        : 'Made to Order'}
                    </span>
                  </p>
                  <h3
                    className={`mt-2 text-lg font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                      isBn ? 'font-bengali' : 'font-display'
                    }`}
                  >
                    {isBn ? product.nameBn : product.nameEn}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
                    {isBn ? product.subtitleBn : product.subtitleEn}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DDD0BC] pt-4 dark:border-[#3B2E26]">
                  <div>
                    <p className="font-ui text-base font-semibold text-[#2C1F18] tabular-nums dark:text-[#F4EBDD]">
                      {product.isStartingPrice && (
                        <span className="mr-1 text-xs font-normal text-[#6E5A4F] dark:text-[#B9A795]">
                          {isBn ? 'শুরু' : 'From'}
                        </span>
                      )}
                      {formatBdt(product.priceBdt, locale)}
                    </p>
                    <p className="font-ui text-xs text-[#6E5A4F] dark:text-[#B9A795]">
                      {isBn ? product.leadTimeBn : product.leadTimeEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-[#A95F43] px-4 py-2 text-xs font-medium text-[#FFFDF9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#8E4C34]"
                  >
                    {isBn ? 'বিস্তারিত ও অর্ডার' : 'View & Order'}
                  </button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </section>

      {/* Section 4: Dual Studio Advantage (Illustration + Physical Craft + Preserved Story Reader) */}
      <section className="py-14">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#DDD0BC] bg-[#FAF5EC] p-8 sm:p-10 lg:grid-cols-12 dark:border-[#3B2E26] dark:bg-[#251D18]">
          <div className="lg:col-span-7">
            <p className="font-ui text-xs font-medium text-[#64765B] dark:text-[#9BB090]">
              {isBn ? 'কেন কল্পনা অনন্য' : 'The Kolpona Advantage'}
            </p>
            <h2
              className={`mt-2 text-2xl font-normal text-[#2C1F18] sm:text-3xl dark:text-[#F4EBDD] ${
                isBn ? 'font-bengali' : 'font-display'
              }`}
            >
              {isBn
                ? 'ডিজিটাল গল্পপাঠ ও বাস্তব কারুশিল্প—একই ছাদের নিচে'
                : 'Personal stories you can read aloud—and hold in your hands'}
            </h2>
            <p
              className={`mt-4 max-w-2xl text-sm leading-relaxed text-[#5E4A3E] sm:text-base dark:text-[#D7C8B5] ${
                isBn ? 'font-bengali' : 'font-prose'
              }`}
            >
              {isBn
                ? 'আমাদের স্টুডিওর শুরু হয়েছিল শিশুদের অলংকৃত গল্প ও অডিও পাঠের মাধ্যমে। এখন সেই গল্পগুলোকে আমরা নিয়ে এসেছি কাঠের স্মৃতির বাক্স, বাঁশের আলো ও বিশেষ উপহারের জগতে।'
                : 'Born from our illustrated storytelling and audio studio (Zed’s Draw), Kolpona brings illustration together with real bamboo and wood craftmakers—so your family’s story can live both in our interactive audio reader and as a handmade heirloom.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenStories}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#64765B] px-5 py-2 text-sm font-medium text-[#FFFDF9] whitespace-nowrap shrink-0 transition-colors hover:bg-[#52624A]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{isBn ? 'গল্প ও অডিও স্টুডিও খুলুন' : 'Read Illustrated Stories'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenCustomOrder}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBBBA3] bg-transparent px-5 py-2 text-sm font-medium text-[#49372D] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:text-[#F4EBDD] dark:hover:bg-[#312620]"
              >
                <span>{isBn ? 'নিজের আইডিয়া পাঠান' : 'Share Your Gift Idea'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-[#DDD0BC] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 dark:border-[#3B2E26]">
            <div>
              <p className="font-ui text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
                {isBn ? 'বাংলাদেশ অর্ডার ও ডেলিভারি' : 'Ordering Across Bangladesh'}
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-[#49372D] dark:text-[#E7D8C5]">
                <li>
                  {isBn
                    ? '· বিকাশ, নগদ, ব্যাংক ট্রান্সফার ও ক্যাশ অন ডেলিভারি সুবিধা'
                    : '· bKash, Nagad, Bank Transfer & Cash on Delivery (ready items)'}
                </li>
                <li>
                  {isBn
                    ? '· ঢাকায় ডেলিভারি ৳৮০ এবং ঢাকার বাইরে ৳১৫০ (৳৩,৫০০+ অর্ডারে ফ্রি)'
                    : '· Dhaka delivery ৳80 · Nationwide ৳150 (Free above ৳3,500)'}
                </li>
                <li>
                  {isBn
                    ? '· কাস্টম অর্ডারে ডিজাইন ও খরচ অনুমোদনের পর ৫০% অগ্রিম'
                    : '· Custom work follows feasibility check, quote & design approval'}
                </li>
              </ul>
            </div>
            <p className="font-ui text-xs text-[#6E5A4F] dark:text-[#B9A795]">
              {isBn
                ? 'মূল প্রতিষ্ঠান: সোর্ড হল · kolpona.swordhall.tech'
                : 'Parent studio: Sword Hall · kolpona.swordhall.tech'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

import { BookOpenText, Mic, Plus, ShieldCheck, TreeDeciduous } from 'lucide-react';
import { AppLocale, AppView } from '@/types/story';
import { STUDIO_TEAM } from '@/data/kolponaData';
import { AuthBar } from '@/components/AuthBar';

interface KolponaStudioProps {
  locale: AppLocale;
  onAuthChange: (user: import('firebase/auth').User | null) => void;
  canPublishStories: boolean;
  canManageContent: boolean;
  onNavigate: (view: AppView) => void;
}

export function KolponaStudio({
  locale,
  onAuthChange,
  canPublishStories,
  canManageContent,
  onNavigate,
}: KolponaStudioProps) {
  const isBn = locale === 'bn';

  return (
    <div className="mx-auto max-w-[1150px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Studio Intro */}
      <section className="border-b border-[#DDD0BC] pb-10 dark:border-[#3B2E26]">
        <p className="font-ui text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]">
          {isBn ? 'আমাদের স্টুডিও · সোর্ড হল-এর একটি উদ্যোগ' : 'Our Studio · An independent venture by Sword Hall'}
        </p>
        <h1
          className={`mt-2 text-3xl font-normal text-[#2C1F18] sm:text-4xl dark:text-[#F4EBDD] ${
            isBn ? 'font-bengali' : 'font-display'
          }`}
        >
          {isBn
            ? 'কল্পনা: যেখানে গল্প, চিত্রকলা ও কারুশিল্প একসাথে প্রাণ পায়'
            : 'Kolpona: Where Bengali heritage meets contemporary craft'}
        </h1>
        <p
          className={`mt-4 max-w-3xl text-base leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5] ${
            isBn ? 'font-bengali' : 'font-prose'
          }`}
        >
          {isBn
            ? 'সোর্ড হল-এর কারিগরি সহায়তায় কল্পনা পরিচালিত হয় একটি স্বাধীন সৃজনশীল ব্র্যান্ড হিসেবে। আমাদের লক্ষ্য সাধারণ দোকান থেকে আলাদা—প্রতিটি উপহার ও গল্পে মানুষের হাতের ছোঁয়া ও ব্যক্তিগত স্মৃতি ধরে রাখা।'
            : 'While Sword Hall provides digital infrastructure and software engineering, Kolpona stands as an independent creative brand—uniting illustrators, writers, bamboo weavers, and woodworkers to make objects people can see, read, hold, and gift.'}
        </p>
      </section>

      {/* Team Structure */}
      <section className="border-b border-[#DDD0BC] py-12 dark:border-[#3B2E26]">
        <h2
          className={`text-2xl font-normal text-[#2C1F18] dark:text-[#F4EBDD] ${
            isBn ? 'font-bengali' : 'font-display'
          }`}
        >
          {isBn ? 'স্টুডিও টিম ও দায়িত্ব' : 'Kolpona Studio Team'}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STUDIO_TEAM.map((member) => (
            <div
              key={member.roleEn}
              className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 dark:border-[#3B2E26] dark:bg-[#251D18]"
            >
              <h3
                className={`text-base font-medium text-[#2C1F18] dark:text-[#F4EBDD] ${
                  isBn ? 'font-bengali' : 'font-display'
                }`}
              >
                {isBn ? member.roleBn : member.roleEn}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
                {isBn ? member.descBn : member.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quality & Safety Standards */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#DDD0BC] py-12 md:grid-cols-2 dark:border-[#3B2E26]">
        <div className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 sm:p-8 dark:border-[#3B2E26] dark:bg-[#251D18]">
          <h2
            className={`text-xl font-normal text-[#2C1F18] dark:text-[#F4EBDD] ${
              isBn ? 'font-bengali' : 'font-display'
            }`}
          >
            {isBn ? 'মান নিয়ন্ত্রণ ও কাঠ-বাঁশ সুরক্ষা' : 'Production & Quality Standards'}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5E4A3E] dark:text-[#D7C8B5]">
            <li>
              {isBn
                ? '· প্রতিটি বাঁশ ও কাঠের পণ্য মসৃণ স্যান্ডিং ও প্রাকৃতিক মোম/আর্দ্রতা সুরক্ষা পেরিয়ে আসে'
                : '· Multi-stage sanding, natural beeswax/oil finishing, and moisture protection on all timber & bamboo'}
            </li>
            <li>
              {isBn
                ? '· আলো ল্যাম্পে তাপ-নিরাপদ ২৭০০কে এলইডি ও ব্রাইডেড তারের বৈদ্যুতিক পরীক্ষা বাধ্যতামূলক'
                : '· Dedicated electrical insulation & low-heat LED testing on every Alo bamboo lamp before dispatch'}
            </li>
            <li>
              {isBn
                ? '· গ্রাহকের ছবি, ঠিকানা ও ব্যক্তিগত গল্প শুধু অর্ডার-সংশ্লিষ্ট টিমের কাছেই সীমাবদ্ধ থাকে'
                : '· Customer photos and personal family stories are kept strictly private to your active order'}
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#DDD0BC] bg-[#FAF5EC] p-6 sm:p-8 dark:border-[#3B2E26] dark:bg-[#251D18]">
          <h2
            className={`text-xl font-normal text-[#2C1F18] dark:text-[#F4EBDD] ${
              isBn ? 'font-bengali' : 'font-display'
            }`}
          >
            {isBn ? 'ডিজিটাল গল্প, কণ্ঠস্বর ও টিম অ্যাকাউন্ট' : 'Digital Storyhouse & Team Workspace'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5E4A3E] dark:text-[#D7C8B5]">
            {isBn
              ? 'আমাদের ডিজিটাল গল্পঘর, দয়ার বাগান, আয়াত-হাদিস সংকলন এবং স্টুডিও প্রকাশনা টুল এখান থেকে ব্যবহার করা যাবে।'
              : 'Explore our interactive illustrated story archive, Kindness Tree, Wisdom collection, or sign in with your studio Gmail to manage stories and voice tracks.'}
          </p>

          <div className="mt-5">
            <AuthBar onAuthChange={onAuthChange} />
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('kindness')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBBBA3] bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-medium text-[#49372D] hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
            >
              <TreeDeciduous className="h-3.5 w-3.5 text-[#64765B]" aria-hidden="true" />
              <span>{isBn ? 'দয়ার বাগান' : 'Kindness Tree'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wisdom')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBBBA3] bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-medium text-[#49372D] hover:bg-[#EFE3D0] dark:border-[#3B2E26] dark:bg-[#1B1512] dark:text-[#F4EBDD]"
            >
              <BookOpenText className="h-3.5 w-3.5 text-[#A95F43]" aria-hidden="true" />
              <span>{isBn ? 'আয়াত ও হাদিস' : 'Ayats & Hadiths'}</span>
            </button>
            {canPublishStories && (
              <button
                type="button"
                onClick={() => onNavigate('share')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#64765B] px-3.5 py-1.5 text-xs font-medium text-[#FFFDF9]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'নতুন গল্প প্রকাশ' : 'Publish Story'}</span>
              </button>
            )}
            {canManageContent && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('voices')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#A95F43] px-3.5 py-1.5 text-xs font-medium text-[#FFFDF9]"
                >
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'ভয়েস স্টুডিও' : 'Voice Studio'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('control')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#A95F43] px-3.5 py-1.5 text-xs font-medium text-[#A95F43] dark:text-[#D6AD68]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'কন্ট্রোল প্যানেল' : 'Control Panel'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

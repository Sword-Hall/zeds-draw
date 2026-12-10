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
      <section className="border-b border-[#D4C3A3] pb-10 dark:border-[#334137]">
        <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
          {isBn ? (
            <>
              আমাদের স্টুডিও ·{' '}
              <a
                href="https://swordhall.tech"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#B18A52] underline-offset-4 hover:text-[#244B37] dark:hover:text-[#F0E5C9]"
              >
                সোর্ড হল (swordhall.tech)
              </a>
              -এর একটি উদ্যোগ
            </>
          ) : (
            <>
              Our Studio · An independent venture by{' '}
              <a
                href="https://swordhall.tech"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#B18A52] underline-offset-4 hover:text-[#244B37] dark:hover:text-[#F0E5C9]"
              >
                Sword Hall (swordhall.tech)
              </a>
            </>
          )}
        </p>
        <h1
          className={`mt-2 text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9] ${
            isBn ? 'font-bengali' : 'font-display'
          }`}
        >
          {isBn
            ? 'কাঠচড়কি: যেখানে গল্প, চিত্রকলা ও কারুশিল্প একসাথে প্রাণ পায়'
            : 'Kathchorki: Where Bengali heritage meets contemporary craft'}
        </h1>
        <p
          className={`mt-4 max-w-3xl text-base leading-relaxed text-[#645847] dark:text-[#DED2B8] ${
            isBn ? 'font-bengali' : 'font-prose'
          }`}
        >
          {isBn ? (
            <>
              <a
                href="https://swordhall.tech"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#244B37] underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:text-[#F0E5C9]"
              >
                সোর্ড হল (swordhall.tech)
              </a>
              -এর কারিগরি সহায়তায় কাঠচড়কি পরিচালিত হয় একটি স্বাধীন সৃজনশীল ব্র্যান্ড হিসেবে। আমাদের লক্ষ্য সাধারণ দোকান থেকে আলাদা—প্রতিটি উপহার ও গল্পে মানুষের হাতের ছোঁয়া ও ব্যক্তিগত স্মৃতি ধরে রাখা।
            </>
          ) : (
            <>
              While{' '}
              <a
                href="https://swordhall.tech"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#244B37] underline decoration-[#B18A52] underline-offset-4 hover:text-[#1B3A2A] dark:text-[#F0E5C9]"
              >
                Sword Hall (swordhall.tech)
              </a>{' '}
              provides digital infrastructure and software engineering, Kathchorki stands as an independent creative brand—uniting illustrators, writers, bamboo weavers, and woodworkers to make objects people can see, read, hold, and gift.
            </>
          )}
        </p>
      </section>

      {/* Team Structure */}
      <section className="border-b border-[#D4C3A3] py-12 dark:border-[#334137]">
        <h2
          className={`text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9] ${
            isBn ? 'font-bengali' : 'font-display'
          }`}
        >
          {isBn ? 'স্টুডিও টিম ও দায়িত্ব' : 'Kathchorki Studio Team'}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STUDIO_TEAM.map((member) => (
            <div
              key={member.roleEn}
              className="paper-card rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 dark:border-[#334137] dark:bg-[#1E2620]"
            >
              <h3
                className={`text-base font-medium text-[#244B37] dark:text-[#F0E5C9] ${
                  isBn ? 'font-bengali' : 'font-display'
                }`}
              >
                {isBn ? member.roleBn : member.roleEn}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#645847] dark:text-[#DED2B8]">
                {isBn ? member.descBn : member.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quality & Safety Standards */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#D4C3A3] py-12 md:grid-cols-2 dark:border-[#334137]">
        <div className="rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
          <h2
            className={`text-xl font-normal text-[#244B37] dark:text-[#F0E5C9] ${
              isBn ? 'font-bengali' : 'font-display'
            }`}
          >
            {isBn ? 'মান নিয়ন্ত্রণ ও কাঠ-বাঁশ সুরক্ষা' : 'Production & Quality Standards'}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[#645847] dark:text-[#DED2B8]">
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

        <div className="rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
          <h2
            className={`text-xl font-normal text-[#244B37] dark:text-[#F0E5C9] ${
              isBn ? 'font-bengali' : 'font-display'
            }`}
          >
            {isBn ? 'ডিজিটাল গল্প, কণ্ঠস্বর ও টিম অ্যাকাউন্ট' : 'Digital Storyhouse & Team Workspace'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#645847] dark:text-[#DED2B8]">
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
              className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              <TreeDeciduous className="h-3.5 w-3.5 text-[#516446] dark:text-[#879A78]" aria-hidden="true" />
              <span>{isBn ? 'দয়ার বাগান' : 'Kindness Tree'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wisdom')}
              className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#3B3328] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              <BookOpenText className="h-3.5 w-3.5 text-[#B18A52] dark:text-[#C99F61]" aria-hidden="true" />
              <span>{isBn ? 'আয়াত ও হাদিস' : 'Ayats & Hadiths'}</span>
            </button>
            {canPublishStories && (
              <button
                type="button"
                onClick={() => onNavigate('share')}
                className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#244B37] px-3.5 py-1.5 text-xs font-medium text-[#F7EFE0] hover:bg-[#1B3A2A] dark:bg-[#3A6F52]"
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
                  className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#8B6735] px-3.5 py-1.5 text-xs font-medium text-[#F7EFE0] hover:opacity-90 dark:bg-[#C99F61] dark:text-[#161C18]"
                >
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'ভয়েস স্টুডিও' : 'Voice Studio'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('control')}
                  className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#B18A52] px-3.5 py-1.5 text-xs font-medium text-[#8B6735] hover:bg-[#B18A52]/10 dark:border-[#C99F61] dark:text-[#C99F61]"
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

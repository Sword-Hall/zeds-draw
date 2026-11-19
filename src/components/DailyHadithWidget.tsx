/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Bookmark, BookmarkCheck, Quote, RotateCw, Sparkles, Pin } from 'lucide-react';
import { KINDNESS_HADITHS, KindnessHadith } from '@/data/storyData';

interface DailyHadithWidgetProps {
  isAuthorizedOwner: boolean;
}

const PINNED_HADITH_KEY = 'zayd_pinned_hadith_id_v1';

export function DailyHadithWidget({ isAuthorizedOwner }: DailyHadithWidgetProps) {
  const [currentIndex, setCurrentIndex] = useState(() => {
    // Pick based on day of year for pseudo-daily freshness
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    return dayOfYear % KINDNESS_HADITHS.length;
  });

  const [pinnedId, setPinnedId] = useState<string>(() => {
    try {
      return localStorage.getItem(PINNED_HADITH_KEY) || 'every-good-deed';
    } catch {}
    return 'every-good-deed';
  });

  const currentHadith = KINDNESS_HADITHS[currentIndex];
  const pinnedHadith = KINDNESS_HADITHS.find((h) => h.id === pinnedId) || KINDNESS_HADITHS[0];

  const handleNextDaily = () => {
    setCurrentIndex((prev) => (prev + 1) % KINDNESS_HADITHS.length);
  };

  const handlePinCurrent = (id: string) => {
    setPinnedId(id);
    try {
      localStorage.setItem(PINNED_HADITH_KEY, id);
    } catch {}
  };

  return (
    <div className="mb-10 rounded-2xl border border-[#1B5E43]/30 bg-gradient-to-br from-[#1B5E43]/10 via-white to-[#1B5E43]/5 p-6 sm:p-8 dark:border-[#4CA882]/30 dark:from-[#4CA882]/15 dark:via-[#182026] dark:to-[#4CA882]/5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]">
            <Quote className="h-4 w-4" />
          </div>
          <div>
            <p className="font-ui text-xs font-semibold tracking-wider text-[#1B5E43] uppercase dark:text-[#4CA882]">
              Daily Sunnah Wisdom
            </p>
            <h3 className="font-display text-xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
              Hadith of the Day
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleNextDaily}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#5C635E] transition-colors hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Shuffle Daily</span>
          </button>

          {isAuthorizedOwner && (
            <button
              type="button"
              onClick={() => handlePinCurrent(currentHadith.id)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                pinnedId === currentHadith.id
                  ? 'bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]'
                  : 'border border-[#E2DDD3] bg-white text-[#5C635E] hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7]'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              <span>{pinnedId === currentHadith.id ? 'Pinned Favorite' : 'Pin as Favorite'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Featured Hadith */}
        <div className="rounded-xl border border-[#E2DDD3] bg-white p-6 lg:col-span-6 dark:border-[#2A343D] dark:bg-[#11161B]">
          <span className="inline-block rounded bg-[#1B5E43]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#1B5E43] uppercase tracking-wider dark:bg-[#4CA882]/15 dark:text-[#4CA882] mb-3">
            Today’s Reflection
          </span>
          <p
            dir="rtl"
            lang="ar"
            className="font-prose text-right text-lg leading-relaxed text-[#1B5E43] dark:text-[#4CA882]"
          >
            {currentHadith.arabic}
          </p>
          <p className="font-prose mt-3 text-base leading-relaxed text-[#1F2421] dark:text-[#F2EFE9]">
            “{currentHadith.translation}”
          </p>
          <div className="mt-4 border-t border-[#E2DDD3] pt-3 dark:border-[#2A343D]">
            <p className="font-ui text-xs font-semibold text-[#5C635E] dark:text-[#A7B0B7]">
              {currentHadith.source}
            </p>
            <p className="font-prose mt-1 text-xs italic text-[#5C635E] dark:text-[#A7B0B7]">
              {currentHadith.reflection}
            </p>
          </div>
        </div>

        {/* Owner / Pinned Favorite Hadith */}
        <div className="rounded-xl border border-[#1B5E43]/30 bg-white p-6 lg:col-span-6 dark:border-[#4CA882]/30 dark:bg-[#11161B]">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1 rounded bg-[#1B5E43] px-2.5 py-0.5 text-[10px] font-semibold text-white uppercase tracking-wider dark:bg-[#4CA882] dark:text-[#11161B]">
              <Pin className="h-3 w-3" />
              <span>Owner’s Pinned Favorite</span>
            </span>
          </div>
          <p
            dir="rtl"
            lang="ar"
            className="font-prose text-right text-lg leading-relaxed text-[#1B5E43] dark:text-[#4CA882]"
          >
            {pinnedHadith.arabic}
          </p>
          <p className="font-prose mt-3 text-base leading-relaxed text-[#1F2421] dark:text-[#F2EFE9]">
            “{pinnedHadith.translation}”
          </p>
          <div className="mt-4 border-t border-[#E2DDD3] pt-3 dark:border-[#2A343D]">
            <p className="font-ui text-xs font-semibold text-[#5C635E] dark:text-[#A7B0B7]">
              {pinnedHadith.source}
            </p>
            <p className="font-prose mt-1 text-xs italic text-[#5C635E] dark:text-[#A7B0B7]">
              {pinnedHadith.reflection}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

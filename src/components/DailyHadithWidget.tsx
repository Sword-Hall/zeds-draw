/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Quote, RotateCw, Pin, Loader2 } from 'lucide-react';
import { KINDNESS_HADITHS, KindnessHadith } from '@/data/storyData';
import { getAuthHeaders } from '@/utils/firebase';

interface DailyHadithWidgetProps {
  isAuthorizedOwner: boolean;
  hadiths?: KindnessHadith[];
  pinnedHadithId?: string;
  onPinnedChange?: (nextId: string) => void;
}

export function DailyHadithWidget({
  isAuthorizedOwner,
  hadiths,
  pinnedHadithId = 'every-good-deed',
  onPinnedChange,
}: DailyHadithWidgetProps) {
  const pool = hadiths && hadiths.length > 0 ? hadiths : KINDNESS_HADITHS;

  const [currentIndex, setCurrentIndex] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    return dayOfYear % pool.length;
  });

  const [localPinnedId, setLocalPinnedId] = useState<string>(pinnedHadithId);
  const [isPinning, setIsPinning] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const effectivePinnedId = onPinnedChange ? pinnedHadithId : localPinnedId;
  const safeIndex = currentIndex % pool.length;
  const currentHadith = pool[safeIndex] || KINDNESS_HADITHS[0];
  const pinnedHadith =
    pool.find((h) => h.id === effectivePinnedId) ||
    KINDNESS_HADITHS.find((h) => h.id === effectivePinnedId) ||
    KINDNESS_HADITHS[0];

  const handleNextDaily = () => {
    setCurrentIndex((prev) => (prev + 1) % pool.length);
  };

  const handlePinCurrent = async (id: string) => {
    setPinError(null);
    setIsPinning(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/wisdom/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ hadithId: id }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not pin Hadith.');
      }
      setLocalPinnedId(id);
      onPinnedChange?.(id);
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Unable to pin Hadith.');
    } finally {
      setIsPinning(false);
    }
  };

  return (
    <div className="mb-10 rounded-2xl border border-[#B18A52]/40 bg-gradient-to-br from-[#879A78]/12 via-[#FBF6EA] to-[#B18A52]/10 p-6 sm:p-8 dark:border-[#334137] dark:from-[#3A6F52]/18 dark:via-[#161C18] dark:to-[#C99F61]/10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#244B37] text-[#F7EFE0] dark:bg-[#3A6F52]">
            <Quote className="h-4 w-4" />
          </div>
          <div>
            <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              Daily Sunnah Wisdom
            </p>
            <h3 className="font-display text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
              Hadith of the Day
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleNextDaily}
            className="btn-organic inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#645847] transition-colors hover:text-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Shuffle Daily</span>
          </button>

          {isAuthorizedOwner && (
            <button
              type="button"
              disabled={isPinning}
              onClick={() => handlePinCurrent(currentHadith.id)}
              className={`btn-organic inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                effectivePinnedId === currentHadith.id
                  ? 'bg-[#244B37] text-[#F7EFE0] dark:bg-[#3A6F52]'
                  : 'border border-[#D4C3A3] bg-[#FFFFFF] text-[#645847] hover:text-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96]'
              }`}
            >
              {isPinning ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Pin className="h-3.5 w-3.5" />
              )}
              <span>
                {effectivePinnedId === currentHadith.id
                  ? 'Pinned Favorite'
                  : 'Pin as Favorite'}
              </span>
            </button>
          )}
        </div>
      </div>

      {pinError && (
        <p className="mb-4 rounded-lg bg-[#9B442E]/12 px-3 py-2 text-xs text-[#9B442E] dark:text-[#F3B59B]">
          {pinError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Featured Hadith */}
        <div className="rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 lg:col-span-6 dark:border-[#334137] dark:bg-[#1E2620]">
          <p className="font-ui mb-3 text-[11px] font-semibold tracking-wider text-[#516446] uppercase dark:text-[#879A78]">
            Today’s Reflection
          </p>
          <p
            dir="rtl"
            lang="ar"
            className="font-prose text-right text-lg leading-relaxed text-[#244B37] dark:text-[#879A78]"
          >
            {currentHadith.arabic}
          </p>
          <p className="font-prose mt-3 text-base leading-relaxed text-[#3B3328] dark:text-[#F0E5C9]">
            “{currentHadith.translation}”
          </p>
          <div className="mt-4 border-t border-[#D4C3A3] pt-3 dark:border-[#334137]">
            <p className="font-ui text-xs font-semibold text-[#736553] dark:text-[#B8AC96]">
              {currentHadith.source}
            </p>
            <p className="font-prose mt-1 text-xs italic text-[#645847] dark:text-[#DED2B8]">
              {currentHadith.reflection}
            </p>
          </div>
        </div>

        {/* Owner / Pinned Favorite Hadith */}
        <div className="rounded-xl border border-[#B18A52]/50 bg-[#F9F7F1] p-6 lg:col-span-6 dark:border-[#C99F61]/40 dark:bg-[#1E2620]">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-ui inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              <Pin className="h-3 w-3" />
              <span>Owner’s Pinned Favorite</span>
            </span>
          </div>
          <p
            dir="rtl"
            lang="ar"
            className="font-prose text-right text-lg leading-relaxed text-[#244B37] dark:text-[#879A78]"
          >
            {pinnedHadith.arabic}
          </p>
          <p className="font-prose mt-3 text-base leading-relaxed text-[#3B3328] dark:text-[#F0E5C9]">
            “{pinnedHadith.translation}”
          </p>
          <div className="mt-4 border-t border-[#D4C3A3] pt-3 dark:border-[#334137]">
            <p className="font-ui text-xs font-semibold text-[#736553] dark:text-[#B8AC96]">
              {pinnedHadith.source}
            </p>
            <p className="font-prose mt-1 text-xs italic text-[#645847] dark:text-[#DED2B8]">
              {pinnedHadith.reflection}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

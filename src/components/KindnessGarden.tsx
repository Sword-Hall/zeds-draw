/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useEffect, useState } from 'react';
import {
  BookOpenText,
  Plus,
  RotateCcw,
  Sprout,
  Trash2,
  ShieldCheck,
  LogIn,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { KINDNESS_HADITHS, KINDNESS_PRESETS, KindnessHadith } from '@/data/storyData';
import { CommunityWisdomItem } from '@/types/story';
import {
  auth,
  signInWithGoogle,
  onAuthStateChanged,
  getAuthHeaders,
} from '@/utils/firebase';
import { DailyHadithWidget } from '@/components/DailyHadithWidget';
import { ContactDeveloperModal } from '@/components/ContactDeveloperModal';

interface KindnessSeed {
  id: string;
  text: string;
  plantedAt: string;
}

interface KindnessGardenProps {
  communityWisdom?: CommunityWisdomItem[];
  pinnedHadithId?: string;
  isAuthorizedAdmin?: boolean;
  onRefreshWisdom?: () => Promise<void>;
  onPinnedChange?: (nextId: string) => void;
}

const STORAGE_KEY = 'zayd_kindness_seeds_v1';
const MAX_COMMUNITY_WISDOM = 300;

const GROWTH_STAGES = [
  { min: 0, label: 'Ready Soil', summary: 'Plant your first seed of kindness today.' },
  { min: 1, label: 'First Sprout', summary: 'A tender green shoot has opened in the courtyard.' },
  { min: 3, label: 'Young Sapling', summary: 'Your sapling stands strong and green, just like Zayd’s.' },
  { min: 5, label: 'Blossoming Branches', summary: 'Soft coral blossoms are opening with sincere care.' },
  { min: 8, label: 'Fruitful Pomegranate Tree', summary: 'Alhamdulillah — small acts have grown into sweet fruit.' },
];

function getGrowthStage(count: number) {
  let active = GROWTH_STAGES[0];
  for (const stage of GROWTH_STAGES) {
    if (count >= stage.min) active = stage;
  }
  return active;
}

export function KindnessGarden({
  communityWisdom = [],
  pinnedHadithId = 'every-good-deed',
  isAuthorizedAdmin = false,
  onRefreshWisdom,
  onPinnedChange,
}: KindnessGardenProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  const [seeds, setSeeds] = useState<KindnessSeed[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as KindnessSeed[];
    } catch {}
    return [];
  });
  const [inputText, setInputText] = useState('');

  const [localItems, setLocalItems] = useState<CommunityWisdomItem[]>([]);
  const [hadithArabic, setHadithArabic] = useState('');
  const [hadithTranslation, setHadithTranslation] = useState('');
  const [hadithSource, setHadithSource] = useState('');
  const [hadithReflection, setHadithReflection] = useState('');
  const [hadithError, setHadithError] = useState<string | null>(null);
  const [hadithSuccess, setHadithSuccess] = useState(false);
  const [isSubmittingHadith, setIsSubmittingHadith] = useState(false);

  const effectiveWisdom =
    communityWisdom.length > 0 || onRefreshWisdom ? communityWisdom : localItems;

  useEffect(() => {
    if (onRefreshWisdom) return;
    fetch('/api/wisdom')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.items) setLocalItems(data.items);
      })
      .catch(() => {});
  }, [onRefreshWisdom]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
    } catch {}
  }, [seeds]);

  const addSeed = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date();
    const formattedDate = now.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    const nextSeed: KindnessSeed = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      plantedAt: formattedDate,
    };
    setSeeds((prev) => [nextSeed, ...prev]);
    setInputText('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    addSeed(inputText);
  };

  const removeSeed = (id: string) => {
    setSeeds((prev) => prev.filter((item) => item.id !== id));
  };

  const resetGarden = () => {
    setSeeds([]);
  };

  const handleHadithSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setHadithError(null);
    setHadithSuccess(false);

    if (!user) {
      setHadithError('Please sign in with your Gmail account to contribute a Hadith.');
      return;
    }

    if (!hadithTranslation.trim() || !hadithSource.trim()) {
      setHadithError('Please enter at least the English translation and citation reference.');
      return;
    }

    setIsSubmittingHadith(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/wisdom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          type: 'hadith',
          category: 'Kindness',
          arabic: hadithArabic.trim(),
          translation: hadithTranslation.trim(),
          source: hadithSource.trim(),
          reflection: hadithReflection.trim(),
          showInGarden: true,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        item?: CommunityWisdomItem;
        error?: string;
      };
      if (!res.ok || !payload.item) {
        throw new Error(payload.error || 'Could not publish Hadith.');
      }

      if (onRefreshWisdom) {
        await onRefreshWisdom();
      } else {
        setLocalItems((prev) => [payload.item!, ...prev]);
      }

      setHadithArabic('');
      setHadithTranslation('');
      setHadithSource('');
      setHadithReflection('');
      setHadithSuccess(true);
      setTimeout(() => setHadithSuccess(false), 4000);
    } catch (err) {
      setHadithError(err instanceof Error ? err.message : 'Unable to save Hadith.');
    } finally {
      setIsSubmittingHadith(false);
    }
  };

  const gardenHadiths: KindnessHadith[] = effectiveWisdom
    .filter((item) => item.type === 'hadith' && item.showInGarden !== false)
    .map((item) => ({
      id: item.id,
      arabic: item.arabic,
      translation: item.translation,
      source: item.source,
      reflection: item.reflection,
    }));

  const stage = getGrowthStage(seeds.length);
  const count = seeds.length;
  const allHadiths = [...gardenHadiths, ...KINDNESS_HADITHS];
  const nearFreeLimit = effectiveWisdom.length >= MAX_COMMUNITY_WISDOM * 0.85;

  const inputClass =
    'w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]';

  return (
    <section
      id="kindness-tree"
      aria-labelledby="kindness-garden-heading"
      className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-10 dark:border-[#334137] dark:bg-[#1E2620]">
        {/* Custom Storybook Order Banner inside Kindness Tree */}
        <div className="mb-8 rounded-2xl border border-[#B18A52]/40 bg-gradient-to-r from-[#879A78]/14 via-[#FBF6EA] to-[#B18A52]/10 p-6 sm:p-8 dark:border-[#334137] dark:from-[#3A6F52]/20 dark:via-[#161C18] dark:to-[#C99F61]/10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="font-ui mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Custom Family Keepsake</span>
              </p>
              <h3 className="font-display text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
                Order a Custom Storybook for Your Children
              </h3>
              <p className="font-prose mt-2 text-sm text-[#645847] dark:text-[#DED2B8]">
                Commission a personalized illustrated book featuring your child’s name, custom values, and character illustrations based on their photos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOrderModalOpen(true)}
              className="btn-organic inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#244B37] px-6 py-2.5 text-sm font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
            >
              <Sparkles className="h-4 w-4 text-[#C99F61]" aria-hidden="true" />
              <span>Order Custom Book &amp; Story</span>
            </button>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D4C3A3] pb-6 dark:border-[#334137]">
          <div>
            <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              Interactive Family Activity
            </p>
            <h2
              id="kindness-garden-heading"
              className="font-display mt-1.5 text-2xl font-normal text-[#244B37] sm:text-3xl dark:text-[#F0E5C9]"
            >
              Plant Your Own Seed of Kindness
            </h2>
            <p className="font-prose mt-2 max-w-2xl text-sm leading-relaxed text-[#645847] sm:text-base dark:text-[#DED2B8]">
              Record a small act of sadaqah or care you shared today and watch your
              courtyard pomegranate sapling grow leaf by leaf.
            </p>
          </div>
          <div className="font-ui text-right">
            <p className="text-xs text-[#736553] dark:text-[#B8AC96]">
              Seeds Planted
            </p>
            <p className="text-2xl font-semibold tabular-nums text-[#244B37] dark:text-[#F0E5C9]">
              {count}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Dynamic SVG Pomegranate Sapling Visualization */}
          <div className="flex flex-col justify-between rounded-xl border border-[#D4C3A3] bg-[#FFFFFF] p-6 lg:col-span-5 dark:border-[#334137] dark:bg-[#161C18]">
            <div className="flex items-center justify-between text-xs text-[#736553] dark:text-[#B8AC96]">
              <span className="font-semibold text-[#244B37] dark:text-[#879A78]">
                {stage.label}
              </span>
              <span className="tabular-nums">
                Stage {GROWTH_STAGES.indexOf(stage) + 1} / {GROWTH_STAGES.length}
              </span>
            </div>

            <div className="my-6 flex items-center justify-center">
              <svg
                viewBox="0 0 280 260"
                className="h-60 w-full max-w-[280px]"
                role="img"
                aria-label={`Pomegranate sapling illustration showing ${stage.label} with ${count} planted kindness seeds`}
              >
                <rect
                  x="20"
                  y="212"
                  width="240"
                  height="8"
                  rx="4"
                  className="fill-[#D4C3A3] dark:fill-[#334137]"
                />
                <path
                  d="M96 184 L184 184 L172 220 L108 220 Z"
                  fill="#B1744B"
                />
                <rect x="90" y="176" width="100" height="11" rx="3" fill="#C28458" />
                <ellipse cx="140" cy="176" rx="44" ry="4" fill="#5D4433" />

                {count === 0 ? (
                  <ellipse cx="140" cy="174" rx="5" ry="3" fill="#7C5D41" />
                ) : (
                  <path
                    d={
                      count >= 5
                        ? 'M140 176 Q137 132 140 82'
                        : count >= 3
                        ? 'M140 176 Q138 145 140 110'
                        : 'M140 176 Q139 160 140 144'
                    }
                    stroke="#6B4F35"
                    strokeWidth={count >= 5 ? 6 : 4}
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {count >= 1 && (
                  <g>
                    <path
                      d="M140 150 Q122 140 116 149 Q126 158 140 152"
                      fill="#3B825D"
                    />
                    <path
                      d="M140 145 Q158 135 164 144 Q154 153 140 147"
                      fill="#244B37"
                    />
                  </g>
                )}

                {count >= 3 && (
                  <g>
                    <path
                      d="M140 128 Q116 116 100 105"
                      stroke="#6B4F35"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M140 122 Q165 110 180 98"
                      stroke="#6B4F35"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <ellipse cx="98" cy="103" rx="14" ry="7" transform="rotate(-24 98 103)" fill="#3B825D" />
                    <ellipse cx="116" cy="116" rx="12" ry="6" transform="rotate(-15 116 116)" fill="#517A5A" />
                    <ellipse cx="182" cy="96" rx="14" ry="7" transform="rotate(24 182 96)" fill="#244B37" />
                    <ellipse cx="164" cy="110" rx="12" ry="6" transform="rotate(15 164 110)" fill="#3B825D" />
                  </g>
                )}

                {count >= 5 && (
                  <g>
                    <path
                      d="M140 98 Q120 82 108 66"
                      stroke="#6B4F35"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M140 94 Q162 80 174 64"
                      stroke="#6B4F35"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <ellipse cx="140" cy="70" rx="16" ry="9" fill="#3B825D" />
                    <ellipse cx="112" cy="68" rx="14" ry="8" transform="rotate(-20 112 68)" fill="#517A5A" />
                    <ellipse cx="168" cy="66" rx="14" ry="8" transform="rotate(20 168 66)" fill="#244B37" />
                    <circle cx="104" cy="92" r="5" fill="#E47A61" />
                    <circle cx="176" cy="84" r="5" fill="#E47A61" />
                    <circle cx="136" cy="58" r="5" fill="#EA8F79" />
                  </g>
                )}

                {count >= 8 && (
                  <g>
                    <circle cx="116" cy="120" r="8" fill="#C44536" />
                    <circle cx="165" cy="112" r="8.5" fill="#B5382B" />
                    <circle cx="144" cy="86" r="7.5" fill="#C44536" />
                    <circle cx="113" cy="118" r="2" fill="#E68B7D" />
                    <circle cx="162" cy="110" r="2" fill="#E68B7D" />
                  </g>
                )}
              </svg>
            </div>

            <p className="font-prose text-center text-sm italic text-[#645847] dark:text-[#DED2B8]">
              {stage.summary}
            </p>
          </div>

          {/* Right: Plant Seed Form, Quick Prompts & Planted List */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="kindness-input" className="sr-only">
                  Write a kind act you did today
                </label>
                <input
                  id="kindness-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Write a kind act today (e.g., Helped set the table)..."
                  maxLength={120}
                  className="min-h-[44px] flex-1 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]"
                />
                <button
                  type="submit"
                  className="btn-organic inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#244B37] px-5 py-2.5 text-sm font-medium text-[#F7EFE0] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244B37] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Plant Seed</span>
                </button>
              </form>

              <div className="mt-5">
                <p className="font-ui mb-2.5 text-xs font-medium text-[#736553] dark:text-[#B8AC96]">
                  Quick ideas to plant together:
                </p>
                <div className="flex flex-wrap gap-2">
                  {KINDNESS_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => addSeed(preset)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#3B3328] whitespace-nowrap transition-colors hover:border-[#244B37] hover:bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#DED2B8] dark:hover:border-[#879A78]"
                    >
                      <Sprout
                        className="h-3.5 w-3.5 text-[#516446] dark:text-[#879A78]"
                        aria-hidden="true"
                      />
                      <span>{preset}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Planted Seeds Log */}
              <div className="mt-7 border-t border-[#D4C3A3] pt-5 dark:border-[#334137]">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-ui text-xs font-semibold tracking-wider text-[#736553] uppercase dark:text-[#B8AC96]">
                    Courtyard Seed Log
                  </h3>
                  {seeds.length > 0 && (
                    <button
                      type="button"
                      onClick={resetGarden}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#645847] transition-colors hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Clear Garden</span>
                    </button>
                  )}
                </div>

                {seeds.length === 0 ? (
                  <p className="font-prose rounded-lg border border-dashed border-[#D4C3A3] px-4 py-6 text-center text-sm text-[#645847] dark:border-[#334137] dark:text-[#B8AC96]">
                    No seeds planted yet. Choose an idea above or write your own good deed from today.
                  </p>
                ) : (
                  <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {seeds.map((seed) => (
                      <li
                        key={seed.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2.5 dark:border-[#334137] dark:bg-[#161C18]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-prose truncate text-sm text-[#3B3328] dark:text-[#F0E5C9]">
                            {seed.text}
                          </p>
                          <p className="font-ui text-[11px] text-[#736553] dark:text-[#B8AC96]">
                            Planted {seed.plantedAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSeed(seed.id)}
                          aria-label={`Remove "${seed.text}"`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-[#736553] transition-colors hover:bg-[#F1ECE1] hover:text-[#9B442E] dark:text-[#B8AC96] dark:hover:bg-[#1E2620] dark:hover:text-[#F3B59B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Hadith & Pinned Favorite Widget */}
        <div className="mt-10">
          <DailyHadithWidget
            isAuthorizedOwner={isAuthorizedAdmin}
            hadiths={allHadiths}
            pinnedHadithId={pinnedHadithId}
            onPinnedChange={onPinnedChange}
          />
        </div>

        {/* Prophetic Hadiths on Kindness & Garden of Wisdom */}
        <div className="mt-10 border-t border-[#D4C3A3] pt-8 dark:border-[#334137]">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <BookOpenText
                className="h-5 w-5 text-[#B18A52] dark:text-[#C99F61]"
                aria-hidden="true"
              />
              <div>
                <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
                  Garden of Wisdom
                </p>
                <h3 className="font-display text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
                  Authentic Hadiths on Kindness &amp; Charity
                </h3>
              </div>
            </div>

            {user ? (
              <div className="font-ui flex items-center gap-1.5 text-xs text-[#244B37] dark:text-[#879A78]">
                <ShieldCheck className="h-4 w-4" />
                <span>Verified Gmail — You can post Hadiths below</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={isSigningIn}
                onClick={async () => {
                  setIsSigningIn(true);
                  try {
                    await signInWithGoogle();
                  } catch {
                    setHadithError('Google sign-in was cancelled or blocked.');
                  } finally {
                    setIsSigningIn(false);
                  }
                }}
                className="btn-organic inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#244B37] px-4 py-1.5 text-xs font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In with Gmail to Share Wisdom</span>
              </button>
            )}
          </div>

          {nearFreeLimit && (
            <div className="mb-4 rounded-lg border border-[#9B442E]/30 bg-[#9B442E]/10 px-4 py-2.5 text-xs text-[#9B442E] dark:text-[#F3B59B]">
              Capacity notice: {effectiveWisdom.length} / {MAX_COMMUNITY_WISDOM} community wisdom items stored. Admins can manage entries in Control Panel.
            </div>
          )}

          {/* Contribute Hadith Form */}
          {user && (
            <form
              onSubmit={handleHadithSubmit}
              className="mb-8 rounded-xl border border-[#879A78]/40 bg-[#879A78]/10 p-5 dark:border-[#879A78]/30 dark:bg-[#879A78]/10"
            >
              <h4 className="font-display mb-3 text-sm font-semibold text-[#244B37] dark:text-[#F0E5C9]">
                Contribute to the Garden of Wisdom
              </h4>
              {hadithSuccess && (
                <div className="mb-3 rounded-lg bg-[#244B37] px-3 py-2 text-xs font-medium text-[#F7EFE0] dark:bg-[#3A6F52]">
                  Alhamdulillah! Your Hadith has been saved and shared to the Garden of Wisdom.
                </div>
              )}
              {hadithError && (
                <div className="mb-3 rounded-lg bg-[#9B442E]/12 px-3 py-2 text-xs font-medium text-[#9B442E] dark:text-[#F3B59B]">
                  {hadithError}
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                    Arabic Text (Optional)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={hadithArabic}
                    onChange={(e) => setHadithArabic(e.target.value)}
                    placeholder="e.g. تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                    Hadith Citation (Book / Source / Collection) *
                  </label>
                  <input
                    type="text"
                    value={hadithSource}
                    onChange={(e) => setHadithSource(e.target.value)}
                    placeholder="e.g. Sahih al-Bukhari 6021, Kitab al-Adab"
                    required
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                  English Translation (Required)
                </label>
                <input
                  type="text"
                  value={hadithTranslation}
                  onChange={(e) => setHadithTranslation(e.target.value)}
                  placeholder="e.g. Every act of goodness is charity..."
                  required
                  className={inputClass}
                />
              </div>
              <div className="mt-3">
                <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                  Family Reflection / Lesson
                </label>
                <input
                  type="text"
                  value={hadithReflection}
                  onChange={(e) => setHadithReflection(e.target.value)}
                  placeholder="e.g. A warm smile brightens everyone's day."
                  className={inputClass}
                />
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmittingHadith}
                  className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] disabled:opacity-60 dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
                >
                  {isSubmittingHadith ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isSubmittingHadith
                      ? 'Publishing...'
                      : 'Publish Hadith to Garden'}
                  </span>
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {allHadiths.map((hadith) => (
              <article
                key={hadith.id}
                className="paper-card flex flex-col justify-between rounded-xl border border-[#D4C3A3] bg-[#FFFFFF] p-5 dark:border-[#334137] dark:bg-[#161C18]"
              >
                <div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-prose text-right text-base leading-relaxed text-[#244B37] dark:text-[#879A78]"
                  >
                    {hadith.arabic}
                  </p>
                  <p className="font-prose mt-3 text-sm leading-relaxed text-[#3B3328] dark:text-[#F0E5C9]">
                    “{hadith.translation}”
                  </p>
                </div>

                <div className="mt-4 border-t border-[#D4C3A3]/80 pt-3 dark:border-[#334137]/80">
                  <p className="font-ui text-[11px] font-semibold text-[#736553] dark:text-[#B8AC96]">
                    {hadith.source}
                  </p>
                  <p className="font-prose mt-1.5 text-xs italic leading-relaxed text-[#645847] dark:text-[#DED2B8]">
                    {hadith.reflection}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <ContactDeveloperModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
      />
    </section>
  );
}

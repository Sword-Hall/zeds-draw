/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useMemo, useState, useEffect } from 'react';
import { ArrowLeft, BookOpenText, Check, Copy, Quote, Search, Sparkles, Plus, ShieldCheck, LogIn } from 'lucide-react';
import { WISDOM_ITEMS, WisdomItem } from '@/data/wisdomData';
import { auth, signInWithGoogle, onAuthStateChanged, getAuthHeaders } from '@/utils/firebase';
import { PostEngagementPanel } from '@/components/PostEngagementPanel';
import { ContactDeveloperModal } from '@/components/ContactDeveloperModal';

interface WisdomArchiveProps {
  onBackToLibrary: () => void;
  onNavigateKindness: () => void;
}

export function WisdomArchive({
  onBackToLibrary,
  onNavigateKindness,
}: WisdomArchiveProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  const [communityItems, setCommunityItems] = useState<WisdomItem[]>([]);
  const [isLoadingCommunity, setIsLoadingCommunity] = useState(true);
  const [communityError, setCommunityError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<'all' | 'ayat' | 'hadith'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form submission state
  const [type, setType] = useState<'ayat' | 'hadith'>('hadith');
  const [category, setCategory] = useState<WisdomItem['category']>('Kindness');
  const [arabic, setArabic] = useState('');
  const [translation, setTranslation] = useState('');
  const [source, setSource] = useState('');
  const [reflection, setReflection] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/wisdom')
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load community posts.');
        return response.json() as Promise<{ posts?: WisdomItem[] }>;
      })
      .then((data) => {
        if (!cancelled) setCommunityItems(data.posts ?? []);
      })
      .catch((err) => {
        if (!cancelled) setCommunityError(err instanceof Error ? err.message : 'Could not load community posts.');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCommunity(false);
      });
    return () => { cancelled = true; };
  }, []);

  const categories = ['All', 'Kindness', 'Charity (Sadaqah)', 'Patience (Sabr)', 'Gratitude (Shukr)', 'Character & Truth', 'Knowledge & Wisdom'];

  const allWisdomItems = useMemo(() => [...communityItems, ...WISDOM_ITEMS], [communityItems]);

  const filteredItems = useMemo(() => {
    return allWisdomItems.filter((item) => {
      if (selectedType !== 'all' && item.type !== selectedType) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matches =
          item.translation.toLowerCase().includes(q) ||
          item.arabic.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q) ||
          item.reflection.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [allWisdomItems, selectedCategory, selectedType, searchQuery]);

  const handleCopy = async (item: WisdomItem) => {
    const text = `«${item.arabic}»\n\n"${item.translation}"\n— ${item.source}\n\nReflection: ${item.reflection}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    }
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(false);

    if (!user) {
      setFormError('Please sign in with Google to publish wisdom.');
      return;
    }
    if (!translation.trim() || !source.trim()) {
      setFormError('Please provide the English meaning and a citation source.');
      return;
    }

    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/wisdom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          type,
          category,
          arabic: arabic.trim(),
          translation: translation.trim(),
          source: source.trim(),
          reflection: reflection.trim(),
        }),
      });
      const payload = (await response.json()) as { post?: WisdomItem; error?: string };
      if (!response.ok || !payload.post) {
        throw new Error(payload.error || 'Could not publish wisdom.');
      }
      setCommunityItems((prev) => [payload.post!, ...prev]);
      setArabic('');
      setTranslation('');
      setSource('');
      setReflection('');
      setFormSuccess(true);
      window.setTimeout(() => setFormSuccess(false), 4000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not publish wisdom.');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-6 dark:border-[#2A343D]">
        <div>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="font-ui mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Story Library</span>
          </button>
          <div className="flex items-center gap-2">
            <BookOpenText className="h-5 w-5 text-[#1B5E43] dark:text-[#4CA882]" />
            <p className="font-ui text-xs font-semibold tracking-wider text-[#1B5E43] uppercase dark:text-[#4CA882]">
              Wisdom Library &amp; Community Publishing
            </p>
          </div>
          <h1 className="font-display mt-1 text-3xl font-normal text-[#1F2421] sm:text-4xl dark:text-[#F2EFE9]">
            Quranic Ayats &amp; Prophetic Hadiths Archive
          </h1>
          <p className="font-prose mt-2 max-w-2xl text-sm text-[#5C635E] sm:text-base dark:text-[#A7B0B7]">
            A peaceful, readable archive of timeless wisdom. Read, search, and contribute your favorite Ayats and Hadiths.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOrderModalOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1B5E43]/40 bg-[#1B5E43]/10 px-4 py-2 text-xs font-medium text-[#1B5E43] transition-colors hover:bg-[#1B5E43]/15 dark:border-[#4CA882]/40 dark:bg-[#4CA882]/15 dark:text-[#4CA882]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Order Custom Storybook</span>
          </button>
          <button
            type="button"
            onClick={onNavigateKindness}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
          >
            <span>Visit Kindness Garden</span>
          </button>
        </div>
      </div>

      {/* Contribute Wisdom Form Section */}
      <div className="mb-10 rounded-2xl border border-[#E2DDD3] bg-white p-6 sm:p-8 dark:border-[#2A343D] dark:bg-[#182026]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
              Contribute an Ayat or Hadith
            </h2>
            <p className="font-prose text-xs text-[#5C635E] dark:text-[#A7B0B7]">
              Share an authentic verse or Hadith to publish it instantly in the public Wisdom Library.
            </p>
          </div>

          {!user ? (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={async () => {
                setIsSigningIn(true);
                try {
                  await signInWithGoogle();
                } catch {} finally {
                  setIsSigningIn(false);
                }
              }}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In with Gmail to Publish</span>
            </button>
          ) : (
            <div className="font-ui text-xs text-[#1B5E43] dark:text-[#4CA882] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" />
              <span>Verified Gmail: {user.displayName || user.email}</span>
            </div>
          )}
        </div>

        {user && (
          <form onSubmit={handleFormSubmit} className="space-y-4 pt-2 border-t border-[#E2DDD3] dark:border-[#2A343D]">
            {formSuccess && (
              <div className="rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white dark:bg-[#4CA882] dark:text-[#11161B]">
                Alhamdulillah! Your wisdom has been published to the library.
              </div>
            )}
            {formError && (
              <div className="rounded-lg bg-[#9A3412]/10 px-4 py-2 text-xs font-medium text-[#9A3412] dark:text-[#FBBF24]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'ayat' | 'hadith')}
                  className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
                >
                  <option value="hadith">Prophetic Hadith</option>
                  <option value="ayat">Quranic Ayat</option>
                </select>
              </div>

              <div>
                <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as WisdomItem['category'])}
                  className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
                >
                  {categories.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                  Arabic Text (Optional)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={arabic}
                  onChange={(e) => setArabic(e.target.value)}
                  placeholder="e.g. إِنَّ اللَّهَ مَعَ الصَّابِرِينَ"
                  className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
                />
              </div>
              <div>
                <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                  Citation / Source (Required) *
                </label>
                <input
                  type="text"
                  required
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. Surah Al-Baqarah 2:153 or Sahih Muslim"
                  className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
                />
              </div>
            </div>

            <div>
              <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                English Translation / Meaning *
              </label>
              <input
                type="text"
                required
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder="e.g. Indeed, Allah is with the patient."
                className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
              />
            </div>

            <div>
              <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                Reflection / Lesson
              </label>
              <input
                type="text"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="e.g. Patience brings inner calm and steadfastness."
                className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1B5E43] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Publish to Wisdom Library</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Filters & Search */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E2DDD3] bg-[#F4F1EA] p-1 dark:border-[#2A343D] dark:bg-[#182026]">
            {(['all', 'ayat', 'hadith'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  selectedType === t
                    ? 'bg-white text-[#1F2421] shadow-xs dark:bg-[#11161B] dark:text-[#F2EFE9]'
                    : 'text-[#5C635E] hover:text-[#1F2421] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {t === 'all' ? 'All Sources' : t === 'ayat' ? 'Quranic Ayats' : 'Hadiths'}
              </button>
            ))}
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#E2DDD3] bg-white px-3.5 py-2 text-xs font-medium text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C635E] dark:text-[#A7B0B7]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wisdom, translations..."
            className="min-h-[40px] w-full rounded-lg border border-[#E2DDD3] bg-white pr-4 pl-9 text-xs text-[#1F2421] placeholder:text-[#787F7A] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
          />
        </div>
      </div>

      {/* Wisdom Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoadingCommunity && (
          <p className="mb-4 text-xs text-[#787F7A]" role="status">Loading community posts...</p>
        )}
        {communityError && (
          <p className="mb-4 text-xs text-[#9A3412] dark:text-[#FBBF24]" role="alert">{communityError}</p>
        )}
        {filteredItems.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E2DDD3] bg-white p-6 shadow-xs transition-shadow hover:shadow-md dark:border-[#2A343D] dark:bg-[#182026]"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-block rounded-full bg-[#1B5E43]/10 px-3 py-1 text-[11px] font-semibold text-[#1B5E43] uppercase tracking-wider dark:bg-[#4CA882]/15 dark:text-[#4CA882]">
                  {item.category}
                </span>
                <span className="font-ui text-xs text-[#5C635E] uppercase tracking-wider dark:text-[#A7B0B7]">
                  {item.type === 'ayat' ? 'Quran' : 'Hadith'}
                </span>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-prose text-right text-lg leading-relaxed text-[#1B5E43] dark:text-[#4CA882]"
              >
                {item.arabic}
              </p>

              <p className="font-prose mt-4 text-sm leading-relaxed text-[#1F2421] dark:text-[#F2EFE9]">
                “{item.translation}”
              </p>
            </div>

            <div className="mt-6 border-t border-[#E2DDD3]/80 pt-4 dark:border-[#2A343D]/80">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-ui text-xs font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
                    {item.source}
                  </p>
                  {item.authorName && (
                    <p className="font-ui mt-1 text-[11px] text-[#787F7A] dark:text-[#88929A]">
                      Shared by {item.authorName}
                    </p>
                  )}
                  <p className="font-prose mt-1 text-xs italic text-[#5C635E] dark:text-[#A7B0B7]">
                    {item.reflection}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  aria-label="Copy wisdom"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] text-[#5C635E] transition-colors hover:border-[#1B5E43] hover:text-[#1B5E43] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7] dark:hover:border-[#4CA882]"
                >
                  {copiedId === item.id ? <Check className="h-4 w-4 text-[#1B5E43] dark:text-[#4CA882]" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <PostEngagementPanel postId={item.id} title={item.translation} />
          </article>
        ))}
      </div>

      <ContactDeveloperModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
      />
    </div>
  );
}

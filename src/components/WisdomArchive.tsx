/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useMemo, useState, useEffect } from 'react';
import { ArrowLeft, BookOpenText, Check, Copy, Search, Sparkles, Plus, ShieldCheck, LogIn } from 'lucide-react';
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
        return response.json() as Promise<{ items?: WisdomItem[] }>;
      })
      .then((data) => {
        if (!cancelled) setCommunityItems(data.items ?? []);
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
      const payload = (await response.json()) as { item?: WisdomItem; error?: string };
      if (!response.ok || !payload.item) {
        throw new Error(payload.error || 'Could not publish wisdom.');
      }
      setCommunityItems((prev) => [payload.item!, ...prev]);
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

  const fieldClass =
    'w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-xs text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]';

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#D4C3A3] pb-6 dark:border-[#334137]">
        <div>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="font-ui mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Story Library</span>
          </button>
          <div className="flex items-center gap-2">
            <BookOpenText className="h-5 w-5 text-[#B18A52] dark:text-[#C99F61]" />
            <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              Wisdom Library &amp; Community Publishing
            </p>
          </div>
          <h1 className="font-display mt-1 text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9]">
            Quranic Ayats &amp; Prophetic Hadiths Archive
          </h1>
          <p className="font-prose mt-2 max-w-2xl text-sm text-[#645847] sm:text-base dark:text-[#DED2B8]">
            A peaceful, readable archive of timeless wisdom. Read, search, and contribute your favorite Ayats and Hadiths.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOrderModalOpen(true)}
            className="btn-organic inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#B18A52]/60 bg-[#FBF6EA] px-4 py-2 text-xs font-medium text-[#3B3328] transition-colors hover:bg-[#E6D7B6] dark:border-[#C99F61]/50 dark:bg-[#1E2620] dark:text-[#C99F61]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B18A52] dark:text-[#C99F61]" />
            <span>Order Custom Storybook</span>
          </button>
          <button
            type="button"
            onClick={onNavigateKindness}
            className="btn-organic inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
          >
            <span>Visit Kindness Garden</span>
          </button>
        </div>
      </div>

      {/* Contribute Wisdom Form Section */}
      <div className="mb-10 rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
              Contribute an Ayat or Hadith
            </h2>
            <p className="font-prose text-xs text-[#645847] dark:text-[#DED2B8]">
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
              className="btn-organic inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#244B37] px-4 py-1.5 text-xs font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In with Gmail to Publish</span>
            </button>
          ) : (
            <div className="font-ui flex items-center gap-1.5 text-xs text-[#244B37] dark:text-[#879A78]">
              <ShieldCheck className="h-4 w-4" />
              <span>Verified Gmail: {user.displayName || user.email}</span>
            </div>
          )}
        </div>

        {user && (
          <form onSubmit={handleFormSubmit} className="space-y-4 border-t border-[#D4C3A3] pt-4 dark:border-[#334137]">
            {formSuccess && (
              <div className="rounded-lg bg-[#244B37] px-4 py-2 text-xs font-medium text-[#F7EFE0] dark:bg-[#3A6F52]">
                Alhamdulillah! Your wisdom has been published to the library.
              </div>
            )}
            {formError && (
              <div className="rounded-lg bg-[#9B442E]/12 px-4 py-2 text-xs font-medium text-[#9B442E] dark:text-[#F3B59B]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'ayat' | 'hadith')}
                  className={fieldClass}
                >
                  <option value="hadith">Prophetic Hadith</option>
                  <option value="ayat">Quranic Ayat</option>
                </select>
              </div>

              <div>
                <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as WisdomItem['category'])}
                  className={fieldClass}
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
                <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                  Arabic Text (Optional)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={arabic}
                  onChange={(e) => setArabic(e.target.value)}
                  placeholder="e.g. إِنَّ اللَّهَ مَعَ الصَّابِرِينَ"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                  Citation / Source (Required) *
                </label>
                <input
                  type="text"
                  required
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. Surah Al-Baqarah 2:153 or Sahih Muslim"
                  className={fieldClass}
                />
              </div>
            </div>

            <div>
              <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                English Translation / Meaning *
              </label>
              <input
                type="text"
                required
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder="e.g. Indeed, Allah is with the patient."
                className={fieldClass}
              />
            </div>

            <div>
              <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                Reflection / Lesson
              </label>
              <input
                type="text"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="e.g. Patience brings inner calm and steadfastness."
                className={fieldClass}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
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
          <div className="inline-flex rounded-lg border border-[#D4C3A3] bg-[#E6D7B6]/70 p-1 dark:border-[#334137] dark:bg-[#1E2620]">
            {(['all', 'ayat', 'hadith'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  selectedType === t
                    ? 'bg-[#FBF6EA] text-[#244B37] shadow-xs dark:bg-[#161C18] dark:text-[#F0E5C9]'
                    : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
                }`}
              >
                {t === 'all' ? 'All Sources' : t === 'ayat' ? 'Quranic Ayats' : 'Hadiths'}
              </button>
            ))}
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-xs font-medium text-[#3B3328] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#736553] dark:text-[#B8AC96]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wisdom, translations..."
            className="min-h-[40px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] pr-4 pl-9 text-xs text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
          />
        </div>
      </div>

      {/* Wisdom Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoadingCommunity && (
          <p className="mb-4 text-xs text-[#736553] dark:text-[#B8AC96]" role="status">Loading community posts...</p>
        )}
        {communityError && (
          <p className="mb-4 text-xs text-[#9B442E] dark:text-[#F3B59B]" role="alert">{communityError}</p>
        )}
        {filteredItems.map((item) => (
          <article
            key={item.id}
            className="paper-card flex flex-col justify-between rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 dark:border-[#334137] dark:bg-[#1E2620]"
          >
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="font-ui text-[11px] font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
                  {item.category}
                </span>
                <span className="font-ui text-[11px] font-medium tracking-wider text-[#516446] uppercase dark:text-[#879A78]">
                  {item.type === 'ayat' ? 'Quran' : 'Hadith'}
                </span>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-prose text-right text-lg leading-relaxed text-[#244B37] dark:text-[#879A78]"
              >
                {item.arabic}
              </p>

              <p className="font-prose mt-4 text-sm leading-relaxed text-[#3B3328] dark:text-[#F0E5C9]">
                “{item.translation}”
              </p>
            </div>

            <div className="mt-6 border-t border-[#D4C3A3]/80 pt-4 dark:border-[#334137]/80">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-ui text-xs font-semibold text-[#244B37] dark:text-[#F0E5C9]">
                    {item.source}
                  </p>
                  {item.authorName && (
                    <p className="font-ui mt-1 text-[11px] text-[#736553] dark:text-[#B8AC96]">
                      Shared by {item.authorName}
                    </p>
                  )}
                  <p className="font-prose mt-1 text-xs italic text-[#645847] dark:text-[#DED2B8]">
                    {item.reflection}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  aria-label="Copy wisdom"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] text-[#645847] transition-colors hover:border-[#244B37] hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96] dark:hover:border-[#879A78]"
                >
                  {copiedId === item.id ? <Check className="h-4 w-4 text-[#244B37] dark:text-[#879A78]" /> : <Copy className="h-4 w-4" />}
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

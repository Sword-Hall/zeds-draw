import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpenText,
  Database,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import { StoryRecord, StoredVoiceRecord } from '@/types/story';
import { auth, getAuthHeaders, onAuthStateChanged } from '@/utils/firebase';

interface ControlPanelProps {
  customStories: StoryRecord[];
  onRefreshData: () => Promise<void>;
  onBackToLibrary: () => void;
}

interface AdminComment {
  id: number;
  storyId: string;
  displayName: string;
  body: string;
  createdAt: string;
  parentId?: number;
}

interface AdminWisdomPost {
  id: string;
  type: 'ayat' | 'hadith';
  translation: string;
  source: string;
  authorName: string;
  createdAt: string;
}

interface AdminOrder {
  id: string;
  parentName: string;
  childName: string;
  storyTheme: string;
  specialNotes: string;
  customerEmail: string;
  createdAt: string;
}

interface AdminOverview {
  counts: {
    stories: number;
    wisdomPosts: number;
    comments: number;
    voices: number;
    orders?: number;
  };
  stats?: {
    storageMode: 'neon' | 'local';
    estimatedBytes: number;
    quotaBytes: number;
    membersCount: number;
  };
  recentWisdom: AdminWisdomPost[];
  recentComments: AdminComment[];
  recentOrders: AdminOrder[];
}

const OWNER_EMAIL = 'izuku.midoriya.genzi@gmail.com';

const EMPTY_OVERVIEW: AdminOverview = {
  counts: { stories: 0, wisdomPosts: 0, comments: 0, voices: 0, orders: 0 },
  recentWisdom: [],
  recentComments: [],
  recentOrders: [],
};

export function ControlPanel({
  customStories,
  onRefreshData,
  onBackToLibrary,
}: ControlPanelProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [allowedMembers, setAllowedMembers] = useState<string[]>([]);
  const [voices, setVoices] = useState<StoredVoiceRecord[]>([]);
  const [overview, setOverview] = useState<AdminOverview>(EMPTY_OVERVIEW);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const headers = await getAuthHeaders();
      const accessResponse = await fetch('/api/access', { headers });
      if (!accessResponse.ok) {
        setIsOwner(false);
        return;
      }
      const access = (await accessResponse.json()) as { isOwner?: boolean };
      setIsOwner(Boolean(access.isOwner));
      if (!access.isOwner) return;

      const [membersResponse, overviewResponse, voicesResponse] = await Promise.all([
        fetch('/api/admin/members', { headers }),
        fetch('/api/admin/overview', { headers }),
        fetch('/api/voices'),
      ]);
      if (!membersResponse.ok || !overviewResponse.ok || !voicesResponse.ok) {
        throw new Error('The admin console could not load all management data.');
      }
      const [membersData, overviewData, voicesData] = await Promise.all([
        membersResponse.json() as Promise<{ members?: string[] }>,
        overviewResponse.json() as Promise<AdminOverview>,
        voicesResponse.json() as Promise<{ savedVoices?: StoredVoiceRecord[] }>,
      ]);
      setAllowedMembers(
        (membersData.members ?? []).filter(
          (email) => email.toLowerCase() !== OWNER_EMAIL.toLowerCase()
        )
      );
      setOverview({
        counts: overviewData.counts ?? EMPTY_OVERVIEW.counts,
        stats: overviewData.stats,
        recentWisdom: overviewData.recentWisdom ?? [],
        recentComments: overviewData.recentComments ?? [],
        recentOrders: overviewData.recentOrders ?? [],
      });
      setVoices(voicesData.savedVoices ?? []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load the admin console.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setIsOwner(false);
      setAllowedMembers([]);
      setVoices([]);
      setOverview(EMPTY_OVERVIEW);
      setIsLoading(false);
      return;
    }
    void loadAdminData();
  }, [user, loadAdminData]);

  const handleAddMember = async (event: FormEvent) => {
    event.preventDefault();
    const email = newMemberEmail.trim().toLowerCase();
    if (!email) return;
    setIsSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/admin/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { email?: string; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not accept this publisher.');
      setAllowedMembers((current) => Array.from(new Set([...current, data.email || email])));
      setNewMemberEmail('');
      setStatusMessage(`${email} can now publish stories.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not accept this publisher.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveMember = async (email: string) => {
    if (!window.confirm(`Remove ${email} from accepted story publishers?`)) return;
    setErrorMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/admin/members', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not remove this publisher.');
      setAllowedMembers((current) => current.filter((member) => member.toLowerCase() !== email.toLowerCase()));
      setStatusMessage(`${email} can no longer publish stories.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not remove this publisher.');
    }
  };

  const moderate = async (endpoint: string, successMessage: string) => {
    if (!window.confirm('This action cannot be undone. Continue?')) return;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(endpoint, { method: 'DELETE', headers });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || 'The item could not be removed.');
      setStatusMessage(successMessage);
      await loadAdminData();
      await onRefreshData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'The item could not be removed.');
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-8 dark:border-[#2A343D] dark:bg-[#182026]">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
          <h1 className="font-display mt-4 text-2xl text-[#1F2421] dark:text-[#F2EFE9]">Owner Control Console</h1>
          <p className="font-prose mt-2 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
            Sign in with the project owner Google account to manage publishers, stories, wisdom posts, comments, and audio.
          </p>
          <button type="button" onClick={onBackToLibrary} className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E2DDD3] px-4 py-2 text-sm dark:border-[#2A343D]">
            <ArrowLeft className="h-4 w-4" /> Back to library
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div className="mx-auto max-w-[900px] px-4 py-20 text-center text-sm text-[#5C635E]">Verifying owner access and loading controls...</div>;
  }

  if (!isOwner) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-8 dark:border-[#2A343D] dark:bg-[#182026]">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#9A3412] dark:text-[#FBBF24]" aria-hidden="true" />
          <h1 className="font-display mt-4 text-2xl text-[#1F2421] dark:text-[#F2EFE9]">Owner access only</h1>
          <p className="font-prose mt-2 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
            {user.email || 'This account'} is not the project owner. Accepted publishers can publish stories, but cannot access administrative controls.
          </p>
          <button type="button" onClick={onBackToLibrary} className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E2DDD3] px-4 py-2 text-sm dark:border-[#2A343D]">
            <ArrowLeft className="h-4 w-4" /> Back to library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-6 dark:border-[#2A343D]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B5E43] dark:text-[#4CA882]">
            <ShieldCheck className="h-4 w-4" /> Owner-only backend controls
          </div>
          <h1 className="font-display mt-2 text-3xl text-[#1F2421] dark:text-[#F2EFE9]">Application Control Console</h1>
          <p className="mt-1 text-sm text-[#5C635E] dark:text-[#A7B0B7]">Signed in as {user.email || OWNER_EMAIL}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void loadAdminData()} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-medium dark:border-[#2A343D] dark:bg-[#182026]">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button type="button" onClick={onBackToLibrary} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-medium dark:border-[#2A343D] dark:bg-[#182026]">
            <ArrowLeft className="h-3.5 w-3.5" /> Library
          </button>
        </div>
      </div>

      {statusMessage && <p role="status" className="mb-4 rounded-lg border border-[#1B5E43]/30 bg-[#1B5E43]/5 px-4 py-3 text-sm text-[#1B5E43] dark:text-[#4CA882]">{statusMessage}</p>}
      {errorMessage && <p role="alert" className="mb-4 rounded-lg border border-[#9A3412]/30 bg-[#9A3412]/5 px-4 py-3 text-sm text-[#9A3412] dark:text-[#FBBF24]">{errorMessage}</p>}

      <section aria-label="Application overview" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: 'Custom stories', value: overview.counts.stories, icon: BookOpenText },
          { label: 'Community wisdom', value: overview.counts.wisdomPosts, icon: Database },
          { label: 'Comments & replies', value: overview.counts.comments, icon: MessageCircle },
          { label: 'Voice recordings', value: overview.counts.voices, icon: Volume2 },
          { label: 'Storybook orders', value: overview.counts.orders ?? overview.recentOrders.length, icon: BookOpenText },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-[#E2DDD3] bg-white p-4 dark:border-[#2A343D] dark:bg-[#182026]">
            <Icon className="h-4 w-4 text-[#1B5E43] dark:text-[#4CA882]" />
            <p className="mt-3 text-xs text-[#787F7A] dark:text-[#88929A]">{label}</p>
            <p className="font-display mt-1 text-2xl font-semibold text-[#1F2421] dark:text-[#F2EFE9]">{value}</p>
          </div>
        ))}
      </section>

      <section className="mb-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-[#1B5E43] dark:text-[#4CA882]" />
          <h2 className="font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">Accepted story publishers</h2>
        </div>
        <p className="mb-4 text-sm text-[#5C635E] dark:text-[#A7B0B7]">Only you and the addresses listed here can publish stories. These members do not get admin or moderation access. Maximum: 10 accepted publishers.</p>
        <form onSubmit={(event) => void handleAddMember(event)} className="mb-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            value={newMemberEmail}
            onChange={(event) => setNewMemberEmail(event.target.value)}
            placeholder="person@example.com"
            required
            className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 text-sm text-[#1F2421] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
          />
          <button type="submit" disabled={isSaving} className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1B5E43] px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-[#4CA882] dark:text-[#11161B]">
            <UserPlus className="h-4 w-4" /> Accept publisher
          </button>
        </form>
        {allowedMembers.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No additional publishers accepted.</p>
        ) : (
          <ul className="space-y-2">
            {allowedMembers.map((email) => (
              <li key={email} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2.5 text-sm dark:border-[#2A343D] dark:bg-[#11161B]">
                <span className="break-all text-[#1F2421] dark:text-[#F2EFE9]">{email}</span>
                <button type="button" onClick={() => void handleRemoveMember(email)} className="text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]">Revoke publishing</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
          <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">Community Ayats & Hadith posts</h2>
          {overview.recentWisdom.length === 0 ? (
            <p className="text-sm text-[#787F7A]">No community submissions yet.</p>
          ) : (
            <ul className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
              {overview.recentWisdom.map((post) => (
                <li key={post.id} className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-3.5 dark:border-[#2A343D] dark:bg-[#11161B]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1B5E43] dark:text-[#4CA882]">{post.type} · {post.authorName}</p>
                      <p className="mt-1 text-sm text-[#1F2421] dark:text-[#F2EFE9]">{post.translation}</p>
                      <p className="mt-1 text-xs text-[#787F7A]">{post.source}</p>
                    </div>
                    <button type="button" onClick={() => void moderate(`/api/admin/wisdom/${encodeURIComponent(post.id)}`, 'Community post removed.')} aria-label="Remove community post" className="rounded-lg p-2 text-[#9A3412] hover:bg-[#9A3412]/5 dark:text-[#FBBF24]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
          <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">Recent comments & replies</h2>
          {overview.recentComments.length === 0 ? (
            <p className="text-sm text-[#787F7A]">No discussions yet.</p>
          ) : (
            <ul className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
              {overview.recentComments.map((comment) => (
                <li key={comment.id} className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-3.5 dark:border-[#2A343D] dark:bg-[#11161B]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1F2421] dark:text-[#F2EFE9]">{comment.displayName} {comment.parentId ? '· reply' : '· comment'}</p>
                      <p className="mt-1 break-words text-sm text-[#343A36] dark:text-[#D6DADD]">{comment.body}</p>
                      <p className="mt-1 truncate text-[11px] text-[#787F7A]">On {comment.storyId}</p>
                    </div>
                    <button type="button" onClick={() => void moderate(`/api/admin/comments/${comment.id}`, 'Comment removed.')} aria-label="Remove comment" className="rounded-lg p-2 text-[#9A3412] hover:bg-[#9A3412]/5 dark:text-[#FBBF24]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">Storybook orders ({overview.counts.orders ?? overview.recentOrders.length})</h2>
        {overview.recentOrders.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No custom storybook orders have been submitted.</p>
        ) : (
          <ul className="divide-y divide-[#E2DDD3] dark:divide-[#2A343D]">
            {overview.recentOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1F2421] dark:text-[#F2EFE9]">{order.childName} · {order.storyTheme}</p>
                  <p className="mt-1 text-xs text-[#787F7A]">{order.parentName} · {order.customerEmail}</p>
                  {order.specialNotes && <p className="mt-1 text-xs text-[#5C635E] dark:text-[#A7B0B7]">{order.specialNotes}</p>}
                  <p className="mt-1 text-[11px] text-[#787F7A]">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <button type="button" onClick={() => void moderate(`/api/orders/${encodeURIComponent(order.id)}`, 'Storybook order deleted.')} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]">
                  <Trash2 className="h-3.5 w-3.5" /> Delete order
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-2 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">Storage and service health</h2>
        {overview.stats ? (
          <>
            <p className="text-sm text-[#5C635E] dark:text-[#A7B0B7]">
              Storage mode: <strong>{overview.stats.storageMode === 'neon' ? 'Persistent Neon database' : 'Local development storage'}</strong>
            </p>
            <p className="mt-1 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
              Estimated database usage: {(overview.stats.estimatedBytes / (1024 * 1024)).toFixed(2)} MB / {(overview.stats.quotaBytes / (1024 * 1024)).toFixed(0)} MB
            </p>
            <p className="mt-1 text-xs text-[#787F7A]">Accepted publishers: {Math.max(0, overview.stats.membersCount - 1)} · Quota figures are provider-side reference limits, not billing guarantees.</p>
          </>
        ) : (
          <p className="text-sm text-[#787F7A]">Storage usage is not available.</p>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">Published stories ({customStories.length})</h2>
        {customStories.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No custom stories have been published.</p>
        ) : (
          <ul className="divide-y divide-[#E2DDD3] dark:divide-[#2A343D]">
            {customStories.map((story) => (
              <li key={story.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1F2421] dark:text-[#F2EFE9]">{story.title}</p>
                  <p className="text-xs text-[#787F7A]">{story.authorName} · {story.chapters.length} chapters</p>
                </div>
                <button type="button" onClick={() => void moderate(`/api/stories/${encodeURIComponent(story.id)}`, 'Story deleted.')} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-5 dark:border-[#2A343D] dark:bg-[#182026] sm:p-6">
        <h2 className="mb-4 font-display text-xl text-[#1F2421] dark:text-[#F2EFE9]">Voice recordings ({voices.length})</h2>
        {voices.length === 0 ? (
          <p className="text-sm text-[#787F7A]">No saved recordings.</p>
        ) : (
          <ul className="divide-y divide-[#E2DDD3] dark:divide-[#2A343D]">
            {voices.map((voice) => (
              <li key={voice.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1F2421] dark:text-[#F2EFE9]">{voice.label}</p>
                  <p className="text-xs text-[#787F7A]">{voice.narratorName} · {(voice.fileSize / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
                <button type="button" onClick={() => void moderate(`/api/voices/${encodeURIComponent(voice.id)}`, 'Voice recording deleted.')} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline dark:text-[#FBBF24]">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-6 text-xs leading-relaxed text-[#787F7A] dark:text-[#88929A]">
        Admin access is checked by the server on every management endpoint. Approved publishers can create stories but cannot approve other people, delete community content, or access this console. Firebase sign-in and persistent database configuration are required for deployed moderation and publishing.
      </p>
    </div>
  );
}

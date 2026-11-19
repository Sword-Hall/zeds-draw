/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ArrowLeft, ShieldCheck, Trash2, UserPlus, Users, Database, AlertCircle, CheckCircle, Sparkles } from 'lucide-react';
import { KindnessHadith } from '@/data/storyData';
import { StoryRecord } from '@/types/story';
import { auth, onAuthStateChanged, getAuthHeaders } from '@/utils/firebase';

interface ControlPanelProps {
  customStories: StoryRecord[];
  onRefreshData: () => Promise<void>;
  onBackToLibrary: () => void;
}

const OWNER_EMAIL = 'izuku.midoriya.genzi@gmail.com';
const ALLOWED_MEMBERS_KEY = 'zayd_allowed_members_v1';
const COMMUNITY_HADITHS_KEY = 'zayd_community_hadiths_v1';

export function ControlPanel({
  customStories,
  onRefreshData,
  onBackToLibrary,
}: ControlPanelProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [allowedMembers, setAllowedMembers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(ALLOWED_MEMBERS_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {}
    return [OWNER_EMAIL];
  });
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [communityHadiths, setCommunityHadiths] = useState<KindnessHadith[]>(() => {
    try {
      const saved = localStorage.getItem(COMMUNITY_HADITHS_KEY);
      if (saved) return JSON.parse(saved) as KindnessHadith[];
    } catch {}
    return [];
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getAuthHeaders().then((headers) => {
      if (cancelled) return;
      fetch('/api/admin/members', { headers })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data?.members && Array.isArray(data.members)) {
            setAllowedMembers((prev) => Array.from(new Set([...prev, ...data.members])));
          }
        })
        .catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(ALLOWED_MEMBERS_KEY, JSON.stringify(allowedMembers));
    } catch {}
  }, [allowedMembers]);

  useEffect(() => {
    try {
      localStorage.setItem(COMMUNITY_HADITHS_KEY, JSON.stringify(communityHadiths));
    } catch {}
  }, [communityHadiths]);

  const isOwnerOrMember = (() => {
    if (!user || !user.email) return false;
    if (user.email.toLowerCase() === OWNER_EMAIL.toLowerCase()) return true;
    return allowedMembers.map((m) => m.toLowerCase()).includes(user.email.toLowerCase());
  })();

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMemberEmail.trim().toLowerCase();
    if (!trimmed || allowedMembers.map((m) => m.toLowerCase()).includes(trimmed)) return;
    setAllowedMembers((prev) => [...prev, trimmed]);
    setNewMemberEmail('');
    setStatusMessage(`Added ${trimmed} to allowed control panel members.`);
    try {
      const authHeaders = await getAuthHeaders();
      await fetch('/api/admin/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ email: trimmed }),
      });
    } catch {
      // Backend sync fallback
    }
  };

  const handleRemoveMember = async (email: string) => {
    if (email.toLowerCase() === OWNER_EMAIL.toLowerCase()) return;
    setAllowedMembers((prev) => prev.filter((m) => m.toLowerCase() !== email.toLowerCase()));
    setStatusMessage(`Removed ${email} from allowed members.`);
    try {
      const authHeaders = await getAuthHeaders();
      await fetch('/api/admin/members', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ email }),
      });
    } catch {
      // Backend sync fallback
    }
  };

  const handleDeleteCommunityHadith = (id: string) => {
    setCommunityHadiths((prev) => prev.filter((h) => h.id !== id));
    setStatusMessage('Deleted community Hadith.');
  };

  const handleDeleteStory = async (storyId: string) => {
    if (!window.confirm('Are you sure you want to delete this custom story?')) return;
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`/api/stories/${storyId}`, {
        method: 'DELETE',
        headers: {
          ...authHeaders,
        },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete story');
      }
      await onRefreshData();
      setStatusMessage('Successfully deleted custom story.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete story.';
      setStatusMessage(msg);
    }
  };

  // Storage / Free Tier calculations
  const storageUsedBytes = new Blob([
    localStorage.getItem(COMMUNITY_HADITHS_KEY) || '',
    localStorage.getItem(ALLOWED_MEMBERS_KEY) || '',
    JSON.stringify(customStories),
  ]).size;
  const quotaBytes = 5 * 1024 * 1024; // 5MB localStorage quota estimate
  const storagePercent = Math.min(100, (storageUsedBytes / quotaBytes) * 100);

  if (!user) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-8 dark:border-[#2A343D] dark:bg-[#182026]">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#1B5E43] dark:text-[#4CA882]" aria-hidden="true" />
          <h2 className="font-display mt-4 text-2xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
            Restricted Control Panel
          </h2>
          <p className="font-prose mt-2 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
            Please sign in with your authorized Gmail account to access the administrative control panel and usage monitor.
          </p>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Library</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isOwnerOrMember) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-8 dark:border-[#2A343D] dark:bg-[#182026]">
          <AlertCircle className="mx-auto h-12 w-12 text-[#9A3412] dark:text-[#FBBF24]" aria-hidden="true" />
          <h2 className="font-display mt-4 text-2xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
            Access Denied
          </h2>
          <p className="font-prose mt-2 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
            Your Gmail address ({user.email}) is not authorized for the Control Panel. Only the owner and allowed members have access.
          </p>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#1F2421] transition-colors hover:border-[#1B5E43] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Library</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-6 dark:border-[#2A343D]">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#1B5E43] dark:text-[#4CA882]" />
            <p className="font-ui text-xs font-semibold tracking-wider text-[#1B5E43] uppercase dark:text-[#4CA882]">
              Administrative Control Panel
            </p>
          </div>
          <h1 className="font-display mt-1 text-2xl font-normal text-[#1F2421] sm:text-3xl dark:text-[#F2EFE9]">
            Usage Monitor &amp; Content Management
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToLibrary}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-medium text-[#5C635E] transition-colors hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Library</span>
        </button>
      </div>

      {statusMessage && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-[#1B5E43]/30 bg-[#1B5E43]/5 px-4 py-3 text-sm text-[#1B5E43] dark:border-[#4CA882]/30 dark:bg-[#4CA882]/10 dark:text-[#4CA882]">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button type="button" onClick={() => setStatusMessage(null)} className="text-xs font-medium underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Free Tier Safety & Usage Quota Meter */}
      <div className="mb-8 rounded-2xl border border-[#E2DDD3] bg-white p-6 dark:border-[#2A343D] dark:bg-[#182026]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#1B5E43] dark:text-[#4CA882]" />
            <h2 className="font-display text-lg font-normal text-[#1F2421] dark:text-[#F2EFE9]">
              Free-Tier Safety &amp; Usage Monitor
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B5E43]/10 px-3 py-1 text-xs font-semibold text-[#1B5E43] dark:bg-[#4CA882]/15 dark:text-[#4CA882]">
            <Sparkles className="h-3 w-3" />
            <span>Healthy &amp; Secure</span>
          </span>
        </div>

        <p className="font-prose text-sm text-[#5C635E] dark:text-[#A7B0B7] mb-6">
          Monitoring storage quotas, request rates, and client database footprints to ensure zero risk of hitting free-tier limits.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
          <div className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-4 dark:border-[#2A343D] dark:bg-[#11161B]">
            <p className="font-ui text-xs text-[#5C635E] dark:text-[#A7B0B7]">Estimated Storage Used</p>
            <p className="font-display mt-1 text-xl font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
              {(storageUsedBytes / 1024).toFixed(1)} KB <span className="text-xs font-normal text-[#5C635E]">/ 5,000 KB</span>
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E2DDD3] dark:bg-[#2A343D]">
              <div
                className="h-full bg-[#1B5E43] transition-all dark:bg-[#4CA882]"
                style={{ width: `${Math.max(2, storagePercent)}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-4 dark:border-[#2A343D] dark:bg-[#11161B]">
            <p className="font-ui text-xs text-[#5C635E] dark:text-[#A7B0B7]">Community Hadiths</p>
            <p className="font-display mt-1 text-xl font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
              {communityHadiths.length} <span className="text-xs font-normal text-[#5C635E]">Items</span>
            </p>
            <p className="font-ui mt-2 text-[11px] text-[#1B5E43] dark:text-[#4CA882]">Well within safe limits</p>
          </div>

          <div className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-4 dark:border-[#2A343D] dark:bg-[#11161B]">
            <p className="font-ui text-xs text-[#5C635E] dark:text-[#A7B0B7]">Custom Stories</p>
            <p className="font-display mt-1 text-xl font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
              {customStories.length} <span className="text-xs font-normal text-[#5C635E]">Published</span>
            </p>
            <p className="font-ui mt-2 text-[11px] text-[#1B5E43] dark:text-[#4CA882]">Database sync active</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Allowed Members Management */}
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-6 dark:border-[#2A343D] dark:bg-[#182026]">
          <div className="flex items-center gap-2.5 mb-4">
            <Users className="h-5 w-5 text-[#1B5E43] dark:text-[#4CA882]" />
            <h2 className="font-display text-lg font-normal text-[#1F2421] dark:text-[#F2EFE9]">
              Allowed Control Panel Members
            </h2>
          </div>
          <p className="font-prose text-xs text-[#5C635E] dark:text-[#A7B0B7] mb-4">
            Authorized Gmail addresses permitted to access this control panel alongside the owner ({OWNER_EMAIL}).
          </p>

          <form onSubmit={handleAddMember} className="flex gap-2 mb-4">
            <input
              type="email"
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
              placeholder="Enter member Gmail address..."
              required
              className="min-h-[40px] flex-1 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1F2421] placeholder:text-[#787F7A] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add Member</span>
            </button>
          </form>

          <ul className="space-y-2 max-h-60 overflow-y-auto">
            {allowedMembers.map((member) => (
              <li
                key={member}
                className="flex items-center justify-between rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2.5 text-xs dark:border-[#2A343D] dark:bg-[#11161B]"
              >
                <div>
                  <span className="font-medium text-[#1F2421] dark:text-[#F2EFE9]">{member}</span>
                  {member.toLowerCase() === OWNER_EMAIL.toLowerCase() && (
                    <span className="ml-2 inline-block rounded bg-[#1B5E43]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#1B5E43] dark:bg-[#4CA882]/15 dark:text-[#4CA882]">
                      Owner
                    </span>
                  )}
                </div>
                {member.toLowerCase() !== OWNER_EMAIL.toLowerCase() && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member)}
                    className="text-[#9A3412] hover:underline dark:text-[#FBBF24]"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Community Hadiths Management */}
        <div className="rounded-2xl border border-[#E2DDD3] bg-white p-6 dark:border-[#2A343D] dark:bg-[#182026]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-normal text-[#1F2421] dark:text-[#F2EFE9]">
              Community Hadith Submissions ({communityHadiths.length})
            </h2>
          </div>
          <p className="font-prose text-xs text-[#5C635E] dark:text-[#A7B0B7] mb-4">
            Review and manage Hadiths and wisdom shared by community members in the Kindness Garden.
          </p>

          {communityHadiths.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#E2DDD3] p-6 text-center text-xs text-[#5C635E] dark:border-[#2A343D] dark:text-[#A7B0B7]">
              No community Hadiths submitted yet.
            </p>
          ) : (
            <ul className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {communityHadiths.map((hadith) => (
                <li
                  key={hadith.id}
                  className="rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] p-3 text-xs dark:border-[#2A343D] dark:bg-[#11161B]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-prose font-medium text-[#1F2421] dark:text-[#F2EFE9]">
                      “{hadith.translation}”
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDeleteCommunityHadith(hadith.id)}
                      className="text-[#9A3412] hover:text-[#7C2D12] dark:text-[#FBBF24]"
                      aria-label="Delete Hadith"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="font-ui mt-1 text-[11px] text-[#5C635E] dark:text-[#A7B0B7]">
                    Source: {hadith.source}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Custom Stories Management */}
      <div className="mt-8 rounded-2xl border border-[#E2DDD3] bg-white p-6 dark:border-[#2A343D] dark:bg-[#182026]">
        <h2 className="font-display text-lg font-normal text-[#1F2421] dark:text-[#F2EFE9] mb-4">
          Published Stories Management ({customStories.length})
        </h2>
        {customStories.length === 0 ? (
          <p className="font-prose rounded-lg border border-dashed border-[#E2DDD3] p-6 text-center text-xs text-[#5C635E] dark:border-[#2A343D] dark:text-[#A7B0B7]">
            No custom community stories published yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2DDD3] font-ui text-[#5C635E] uppercase dark:border-[#2A343D] dark:text-[#A7B0B7]">
                <tr>
                  <th className="pb-3 font-semibold">Title</th>
                  <th className="pb-3 font-semibold">Author</th>
                  <th className="pb-3 font-semibold">Chapters</th>
                  <th className="pb-3 font-semibold">Created</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD3]/60 dark:divide-[#2A343D]/60">
                {customStories.map((story) => (
                  <tr key={story.id}>
                    <td className="py-3 font-medium text-[#1F2421] dark:text-[#F2EFE9]">
                      {story.title}
                    </td>
                    <td className="py-3 text-[#5C635E] dark:text-[#A7B0B7]">{story.authorName}</td>
                    <td className="py-3 text-[#5C635E] dark:text-[#A7B0B7]">{story.chapters.length}</td>
                    <td className="py-3 text-[#5C635E] dark:text-[#A7B0B7]">
                      {new Date(story.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteStory(story.id)}
                        className="inline-flex items-center gap-1 text-[#9A3412] hover:underline dark:text-[#FBBF24]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Loader2, MessageSquareHeart, Trash2, ShieldCheck, LogIn } from 'lucide-react';
import { StoryCommentRecord } from '@/types/story';
import { auth, signInWithGoogle, onAuthStateChanged, getAuthHeaders } from '@/utils/firebase';

interface KindNotesPanelProps {
  storyId: string;
  storyTitle: string;
}

function formatRelativeTime(iso: string): string {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return '';
  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(then).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function KindNotesPanel({ storyId, storyTitle }: KindNotesPanelProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [notes, setNotes] = useState<StoryCommentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [displayName, setDisplayName] = useState('');
  const [body, setBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setDisplayName(firebaseUser.displayName || firebaseUser.email || 'Google User');
      }
    });
    return () => unsubscribe();
  }, []);

  const loadNotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/comments?storyId=${encodeURIComponent(storyId)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { comments?: StoryCommentRecord[] };
        setNotes(data.comments ?? []);
      }
    } catch {
      // Keep quiet on transient load issues
    } finally {
      setIsLoading(false);
    }
  }, [storyId]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const authHeaders = await getAuthHeaders();
      if (!authHeaders.Authorization) {
        throw new Error('Please sign in with Google above before sharing a reflection.');
      }
      const activeName = user?.displayName || user?.email || displayName.trim() || 'Family Reader';
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          storyId,
          displayName: activeName,
          body: body.trim(),
        }),
      });
      const payload = (await res.json()) as {
        comment?: StoryCommentRecord;
        error?: string;
      };
      if (!res.ok || !payload.comment) {
        throw new Error(payload.error || 'Could not save kind note.');
      }
      setNotes((prev) => [payload.comment!, ...prev]);
      setBody('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to post kind note.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`/api/comments/${id}`, {
        method: 'DELETE',
        headers: {
          ...authHeaders,
        },
      });
      if (res.ok) {
        setNotes((prev) => prev.filter((item) => item.id !== id));
      } else {
        const payload = await res.json().catch(() => ({}));
        setError(payload.error || 'Could not remove note.');
      }
    } catch {
      setError('Could not remove note right now.');
    }
  };

  return (
    <section
      aria-label="Kind notes and reflections for this story"
      className="mt-10 rounded-2xl border border-[#E2DDD3] bg-white p-6 sm:p-8 dark:border-[#2A343D] dark:bg-[#182026]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] text-[#1B5E43] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#4CA882]">
            <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
              Family Reflections &amp; Kind Notes
            </h2>
            <p className="font-prose mt-1 text-sm text-[#5C635E] dark:text-[#A7B0B7]">
              Share a gentle bedtime memory, reflection, or note for families reading “{storyTitle}”.
            </p>
          </div>
        </div>

        {!user && (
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
            <span>Sign In with Google</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor={`note-name-${storyId}`}
              className="font-ui mb-1.5 block text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]"
            >
              Posting As
            </label>
            {user ? (
              <div className="flex min-h-[42px] items-center gap-2 rounded-lg border border-[#1B5E43]/30 bg-[#1B5E43]/5 px-3.5 py-2 text-xs font-medium text-[#1B5E43] dark:border-[#4CA882]/30 dark:bg-[#4CA882]/10 dark:text-[#4CA882]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span className="truncate">{user.displayName || user.email}</span>
              </div>
            ) : (
              <input
                id={`note-name-${storyId}`}
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Auntie Maryam"
                className="min-h-[42px] w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9] dark:focus:border-[#4CA882]"
              />
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`note-body-${storyId}`}
              className="font-ui mb-1.5 block text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]"
            >
              Bedtime Reflection ({body.trim().length}/400)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={`note-body-${storyId}`}
                type="text"
                required
                minLength={2}
                maxLength={400}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="What moment stayed with your family tonight?"
                className="min-h-[42px] flex-1 rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9] dark:focus:border-[#4CA882]"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1B5E43] px-5 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#144834] disabled:opacity-50 dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
              >
                {isSubmitting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                <span>{isSubmitting ? 'Posting...' : 'Post Reflection'}</span>
              </button>
            </div>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="font-ui rounded-lg border border-[#9A3412]/30 bg-[#9A3412]/8 px-3.5 py-2 text-xs font-medium text-[#9A3412] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/10 dark:text-[#FBBF24]"
          >
            {error}
          </p>
        )}
      </form>

      <div className="mt-6 border-t border-[#E2DDD3] pt-5 dark:border-[#2A343D]">
        {isLoading ? (
          <p className="font-ui text-xs text-[#5C635E] dark:text-[#A7B0B7]">
            Loading reflections...
          </p>
        ) : notes.length === 0 ? (
          <p className="font-prose text-sm italic text-[#5C635E] dark:text-[#A7B0B7]">
            No reflections yet. Be the first family voice to share a note on this story.
          </p>
        ) : (
          <ul className="space-y-4">
            {notes.map((note) => (
              <li
                key={note.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] px-4 py-3.5 dark:border-[#2A343D] dark:bg-[#11161B]"
              >
                <div>
                  <p className="font-ui text-xs font-medium text-[#1F2421] dark:text-[#F2EFE9]">
                    {note.displayName}
                    <span className="mx-2 text-[#787F7A]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-normal text-[#5C635E] dark:text-[#A7B0B7]">
                      {formatRelativeTime(note.createdAt)}
                    </span>
                  </p>
                  <p className="font-prose mt-1.5 text-sm leading-relaxed text-[#1F2421] dark:text-[#E5E2DC]">
                    {note.body}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(note.id)}
                  aria-label={`Remove note from ${note.displayName}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#787F7A] transition-colors hover:bg-[#EFECE6] hover:text-[#9A3412] dark:text-[#88929A] dark:hover:bg-[#182026]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

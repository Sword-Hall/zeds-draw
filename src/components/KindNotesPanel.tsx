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
      className="mt-10 rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#879A78]">
            <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
              Family Reflections &amp; Kind Notes
            </h2>
            <p className="font-prose mt-1 text-sm text-[#645847] dark:text-[#B8AC96]">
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
            className="btn-organic inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#244B37] px-4 py-1.5 text-xs font-medium text-[#FBF6EA] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]"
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
              className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
            >
              Posting As
            </label>
            {user ? (
              <div className="flex min-h-[42px] items-center gap-2 rounded-lg border border-[#244B37]/30 bg-[#244B37]/8 px-3.5 py-2 text-xs font-medium text-[#244B37] dark:border-[#879A78]/35 dark:bg-[#879A78]/12 dark:text-[#879A78]">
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
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]"
              />
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`note-body-${storyId}`}
              className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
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
                className="min-h-[42px] flex-1 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-organic inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#FBF6EA] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B3A2A] disabled:opacity-50 dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]"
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
            className="font-ui rounded-lg border border-[#9B442E]/30 bg-[#9B442E]/10 px-3.5 py-2 text-xs font-medium text-[#9B442E] dark:border-[#F3B59B]/40 dark:bg-[#9B442E]/20 dark:text-[#F3B59B]"
          >
            {error}
          </p>
        )}
      </form>

      <div className="mt-6 border-t border-[#D4C3A3] pt-5 dark:border-[#334137]">
        {isLoading ? (
          <p className="font-ui text-xs text-[#645847] dark:text-[#B8AC96]">
            Loading reflections...
          </p>
        ) : notes.length === 0 ? (
          <p className="font-prose text-sm italic text-[#645847] dark:text-[#B8AC96]">
            No reflections yet. Be the first family voice to share a note on this story.
          </p>
        ) : (
          <ul className="space-y-4">
            {notes.map((note) => (
              <li
                key={note.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-3.5 dark:border-[#334137] dark:bg-[#161C18]"
              >
                <div>
                  <p className="font-ui text-xs font-medium text-[#244B37] dark:text-[#F0E5C9]">
                    {note.displayName}
                    <span className="mx-2 text-[#B18A52]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-normal text-[#645847] dark:text-[#B8AC96]">
                      {formatRelativeTime(note.createdAt)}
                    </span>
                  </p>
                  <p className="font-prose mt-1.5 text-sm leading-relaxed text-[#3B3328] dark:text-[#DED2B8]">
                    {note.body}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(note.id)}
                  aria-label={`Remove note from ${note.displayName}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#736553] transition-colors hover:bg-[#F1ECE1] hover:text-[#9B442E] dark:text-[#A49884] dark:hover:bg-[#1E2620] dark:hover:text-[#F3B59B]"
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

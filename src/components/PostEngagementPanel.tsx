import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Heart,
  Lightbulb,
  Loader2,
  LogIn,
  MessageCircle,
  Reply,
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { auth, getAuthHeaders, onAuthStateChanged, signInWithGoogle } from '@/utils/firebase';

interface PostComment {
  id: number;
  storyId: string;
  displayName: string;
  body: string;
  createdAt: string;
  parentId?: number;
  isMine?: boolean;
}

type ReactionKind = 'like' | 'love' | 'insightful';

interface ReactionSummary {
  counts: Record<ReactionKind, number>;
  mine: ReactionKind | null;
}

interface PostEngagementPanelProps {
  postId: string;
  title: string;
}

const EMPTY_REACTIONS: ReactionSummary = {
  counts: { like: 0, love: 0, insightful: 0 },
  mine: null,
};

function timeLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function PostEngagementPanel({ postId, title }: PostEngagementPanelProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [reactions, setReactions] = useState<ReactionSummary>(EMPTY_REACTIONS);
  const [body, setBody] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReacting, setIsReacting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  const loadEngagement = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const [commentsResponse, reactionsResponse] = await Promise.all([
        fetch(`/api/comments?storyId=${encodeURIComponent(postId)}`, { headers }),
        fetch(`/api/reactions?postId=${encodeURIComponent(postId)}`, { headers }),
      ]);
      if (!commentsResponse.ok) throw new Error('Could not load the discussion.');
      if (!reactionsResponse.ok) throw new Error('Could not load reactions.');
      const commentsData = (await commentsResponse.json()) as { comments?: PostComment[] };
      const reactionsData = (await reactionsResponse.json()) as { summary?: ReactionSummary };
      setComments(commentsData.comments ?? []);
      setReactions(reactionsData.summary ?? EMPTY_REACTIONS);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this discussion.');
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    if (isOpen) void loadEngagement();
  }, [isOpen, loadEngagement]);

  const requireSignIn = async () => {
    if (user) return true;
    try {
      await signInWithGoogle();
      return true;
    } catch {
      setError('Please sign in with Google to participate.');
      return false;
    }
  };

  const saveReaction = async (kind: ReactionKind) => {
    if (!(await requireSignIn())) return;
    setIsReacting(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const next = reactions.mine === kind ? null : kind;
      const response = await fetch('/api/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ postId, reaction: next }),
      });
      const data = (await response.json()) as { summary?: ReactionSummary; error?: string };
      if (!response.ok || !data.summary) throw new Error(data.error || 'Could not save reaction.');
      setReactions(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reaction.');
    } finally {
      setIsReacting(false);
    }
  };

  const submitComment = async (event: FormEvent, parentId?: number) => {
    event.preventDefault();
    const text = (parentId ? replyBody : body).trim();
    if (text.length < 2) return;
    if (!(await requireSignIn())) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ storyId: postId, parentId, body: text }),
      });
      const data = (await response.json()) as { comment?: PostComment; error?: string };
      if (!response.ok || !data.comment) throw new Error(data.error || 'Could not publish comment.');
      setComments((current) => [data.comment!, ...current]);
      if (parentId) {
        setReplyBody('');
        setReplyTo(null);
      } else {
        setBody('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish comment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeComment = async (commentId: number) => {
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers,
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not delete comment.');
      setComments((current) => current.filter((item) => item.id !== commentId && item.parentId !== commentId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete comment.');
    }
  };

  const roots = comments.filter((comment) => !comment.parentId);
  const count = comments.length;

  return (
    <section className="mt-4 border-t border-[#E2DDD3]/80 pt-3 dark:border-[#2A343D]/80">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
        className="inline-flex min-h-[38px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-[#1B5E43] transition-colors hover:bg-[#1B5E43]/5 dark:text-[#4CA882] dark:hover:bg-[#4CA882]/10"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{isOpen ? 'Hide discussion' : 'React & discuss'}</span>
        <span className="text-xs font-normal text-[#787F7A] dark:text-[#88929A]">
          {count} {count === 1 ? 'comment' : 'comments'}
        </span>
      </button>

      {isOpen && (
        <div className="mt-3 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {([
              ['like', 'Like', ThumbsUp],
              ['love', 'Love', Heart],
              ['insightful', 'Helpful', Lightbulb],
            ] as const).map(([kind, label, Icon]) => (
              <button
                key={kind}
                type="button"
                onClick={() => void saveReaction(kind)}
                disabled={isReacting}
                aria-pressed={reactions.mine === kind}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  reactions.mine === kind
                    ? 'border-[#1B5E43] bg-[#1B5E43]/10 text-[#1B5E43] dark:border-[#4CA882] dark:bg-[#4CA882]/15 dark:text-[#4CA882]'
                    : 'border-[#E2DDD3] bg-white text-[#5C635E] hover:border-[#1B5E43] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#A7B0B7]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                <span>{reactions.counts[kind] || 0}</span>
              </button>
            ))}
          </div>

          {user ? (
            <form onSubmit={(event) => void submitComment(event)} className="flex flex-col gap-2 sm:flex-row">
              <input
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={400}
                minLength={2}
                required
                aria-label={`Comment on ${title}`}
                placeholder="Write a thoughtful comment..."
                className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-[#E2DDD3] bg-white px-3.5 py-2 text-sm text-[#1F2421] outline-none focus:border-[#1B5E43] dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
              />
              <button
                type="submit"
                disabled={isSubmitting || body.trim().length < 2}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white disabled:opacity-50 dark:bg-[#4CA882] dark:text-[#11161B]"
              >
                {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Comment
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => void requireSignIn()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2DDD3] px-3 py-2 text-xs font-medium text-[#5C635E] dark:border-[#2A343D] dark:text-[#A7B0B7]"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign in to react or comment
            </button>
          )}

          {error && <p role="alert" className="text-xs text-[#9A3412] dark:text-[#FBBF24]">{error}</p>}
          {isLoading ? (
            <p className="text-xs text-[#787F7A]">Loading discussion...</p>
          ) : roots.length === 0 ? (
            <p className="text-xs italic text-[#787F7A] dark:text-[#88929A]">No comments yet. Start a respectful discussion.</p>
          ) : (
            <ul className="space-y-3">
              {roots.map((comment) => {
                const replies = comments.filter((item) => item.parentId === comment.id);
                return (
                  <li key={comment.id} className="rounded-xl bg-[#FAF9F6] px-3.5 py-3 dark:bg-[#11161B]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
                          {comment.displayName}
                          <span className="ml-2 font-normal text-[#787F7A]">{timeLabel(comment.createdAt)}</span>
                        </p>
                        <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#343A36] dark:text-[#D6DADD]">{comment.body}</p>
                      </div>
                      {comment.isMine && (
                        <button type="button" onClick={() => void removeComment(comment.id)} aria-label="Delete your comment" className="rounded p-1 text-[#787F7A] hover:text-[#9A3412]">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      {user && (
                        <button
                          type="button"
                          onClick={() => { setReplyTo(replyTo === comment.id ? null : comment.id); setReplyBody(''); }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1B5E43] hover:underline dark:text-[#4CA882]"
                        >
                          <Reply className="h-3.5 w-3.5" /> Reply
                        </button>
                      )}
                    </div>
                    {replies.length > 0 && (
                      <ul className="mt-3 space-y-2 border-l-2 border-[#D8E4DC] pl-3 dark:border-[#2A493B]">
                        {replies.map((reply) => (
                          <li key={reply.id} className="rounded-lg bg-white/80 px-3 py-2 dark:bg-[#182026]">
                            <p className="text-xs font-semibold text-[#1F2421] dark:text-[#F2EFE9]">
                              {reply.displayName}
                              <span className="ml-2 font-normal text-[#787F7A]">{timeLabel(reply.createdAt)}</span>
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#343A36] dark:text-[#D6DADD]">{reply.body}</p>
                            {reply.isMine && (
                              <button type="button" onClick={() => void removeComment(reply.id)} className="mt-1 text-xs text-[#9A3412] hover:underline">Delete</button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {replyTo === comment.id && (
                      <form onSubmit={(event) => void submitComment(event, comment.id)} className="mt-3 flex gap-2">
                        <input
                          autoFocus
                          value={replyBody}
                          onChange={(event) => setReplyBody(event.target.value)}
                          minLength={2}
                          maxLength={400}
                          required
                          aria-label={`Reply to ${comment.displayName}`}
                          placeholder="Write a reply..."
                          className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#E2DDD3] bg-white px-3 py-2 text-xs text-[#1F2421] outline-none focus:border-[#1B5E43] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#F2EFE9]"
                        />
                        <button type="submit" disabled={isSubmitting || replyBody.trim().length < 2} className="rounded-lg bg-[#1B5E43] px-3 text-xs font-medium text-white disabled:opacity-50 dark:bg-[#4CA882] dark:text-[#11161B]">Reply</button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

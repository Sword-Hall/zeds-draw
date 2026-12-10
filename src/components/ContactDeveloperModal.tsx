/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChangeEvent, FormEvent, useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Send,
  CheckCircle2,
  ShieldCheck,
  LogIn,
  ImagePlus,
  Trash2,
} from 'lucide-react';
import { BookOrderImage } from '@/types/story';
import {
  auth,
  signInWithGoogle,
  onAuthStateChanged,
  getAuthHeaders,
} from '@/utils/firebase';

interface ContactDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

async function compressPhoto(file: File): Promise<BookOrderImage> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  if (file.size <= 450_000) {
    return {
      fileName: file.name,
      mimeType: file.type || 'image/jpeg',
      dataUrl,
    };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({
          fileName: file.name,
          mimeType: file.type || 'image/jpeg',
          dataUrl,
        });
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', 0.8);
      resolve({
        fileName: file.name.replace(/\.[^.]+$/, '.jpg'),
        mimeType: 'image/jpeg',
        dataUrl: compressed,
      });
    };
    img.onerror = () => {
      resolve({
        fileName: file.name,
        mimeType: file.type || 'image/jpeg',
        dataUrl,
      });
    };
    img.src = dataUrl;
  });
}

export function ContactDeveloperModal({
  isOpen,
  onClose,
}: ContactDeveloperModalProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [storyTheme, setStoryTheme] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [childImages, setChildImages] = useState<BookOrderImage[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setParentName((prev) => prev || firebaseUser.displayName || '');
      }
    });
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setError(null);
    const remainingSlots = Math.max(0, 2 - childImages.length);
    const selected = files.slice(0, remainingSlots);

    try {
      const processed = await Promise.all(selected.map(compressPhoto));
      setChildImages((prev) => [...prev, ...processed].slice(0, 2));
    } catch {
      setError('Could not process selected photo. Please try a JPG or PNG.');
    }
  };

  const removePhoto = (index: number) => {
    setChildImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          parentName: parentName.trim(),
          childName: childName.trim(),
          storyTheme: storyTheme.trim(),
          specialNotes: specialNotes.trim(),
          childImages,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || 'Could not submit custom book order.');
      }
      setIsSubmitted(true);
      setStoryTheme('');
      setSpecialNotes('');
      setChildImages([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send request right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#3B3328] placeholder:text-[#736553]/70 focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9] dark:focus:border-[#879A78]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#161C18]/60 p-4 backdrop-blur-xs"
    >
      <div className="relative my-8 w-full max-w-[600px] rounded-2xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 shadow-xl sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#645847] hover:bg-[#F1ECE1] dark:text-[#B8AC96] dark:hover:bg-[#161C18]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-2 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#244B37] text-[#F7EFE0] dark:bg-[#3A6F52]">
            <Sparkles className="h-4 w-4 text-[#C99F61]" />
          </div>
          <h3
            id="contact-modal-title"
            className="font-display text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]"
          >
            Order Custom Story &amp; Book
          </h3>
        </div>
        <p className="font-prose mb-6 text-xs text-[#645847] dark:text-[#DED2B8]">
          Commission a personalized illustrated storybook featuring your child’s name, custom values, and character illustrations based on their photos.
        </p>

        {!user ? (
          <div className="rounded-xl border border-[#D4C3A3] bg-[#FFFFFF] p-6 text-center dark:border-[#334137] dark:bg-[#161C18]">
            <p className="font-prose mb-4 text-sm text-[#645847] dark:text-[#DED2B8]">
              Please sign in with your verified Gmail account to submit a custom storybook order request.
            </p>
            <button
              type="button"
              disabled={isSigningIn}
              onClick={async () => {
                setIsSigningIn(true);
                try {
                  await signInWithGoogle();
                } catch {
                  setError('Google sign-in was cancelled or blocked.');
                } finally {
                  setIsSigningIn(false);
                }
              }}
              className="btn-organic inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In with Gmail</span>
            </button>
          </div>
        ) : isSubmitted ? (
          <div className="rounded-xl border border-[#879A78]/40 bg-[#879A78]/12 p-8 text-center dark:border-[#879A78]/30 dark:bg-[#879A78]/10">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#244B37] dark:text-[#879A78]" />
            <h4 className="font-display mt-3 text-lg font-normal text-[#244B37] dark:text-[#F0E5C9]">
              Order Request Saved!
            </h4>
            <p className="font-prose mt-2 text-xs text-[#645847] dark:text-[#DED2B8]">
              JazakAllah Khair, {parentName}! Your custom book request for {childName} has been saved for the studio team, who will reach out to {user.email}.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false);
                onClose();
              }}
              className="btn-organic mt-6 inline-flex items-center rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F7EFE0] dark:bg-[#3A6F52]"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg bg-[#879A78]/12 px-3.5 py-2 text-xs text-[#244B37] dark:text-[#B8D1A8]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                Ordering as Verified Gmail: <strong>{user.email}</strong>
              </span>
            </div>

            {error && (
              <p className="rounded-lg bg-[#9B442E]/12 px-3.5 py-2 text-xs font-medium text-[#9B442E] dark:text-[#F3B59B]">
                {error}
              </p>
            )}

            <div>
              <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                Parent / Guardian Name *
              </label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="e.g. Fatima & Tariq"
                className={inputClass}
              />
            </div>

            <div>
              <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                Child’s Name &amp; Age (for the Story) *
              </label>
              <input
                type="text"
                required
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="e.g. Zayd or Maryam (Age 6)"
                className={inputClass}
              />
            </div>

            <div>
              <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                Story Theme / Moral / Setting *
              </label>
              <input
                type="text"
                required
                value={storyTheme}
                onChange={(e) => setStoryTheme(e.target.value)}
                placeholder="e.g. Planting a garden in Medina, sharing toys, bedtime gratitude"
                className={inputClass}
              />
            </div>

            <div>
              <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                Child’s Reference Photos for Illustration (Optional, up to 2)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {childImages.length < 2 && (
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[#B18A52] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#8B6735] hover:bg-[#B18A52]/10 dark:border-[#C99F61]/50 dark:bg-[#161C18] dark:text-[#C99F61]">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>Add Child Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                )}

                {childImages.map((img, idx) => (
                  <div
                    key={`${img.fileName}-${idx}`}
                    className="relative flex items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] p-1.5 pr-2 dark:border-[#334137] dark:bg-[#161C18]"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.fileName}
                      className="h-9 w-9 rounded object-cover"
                    />
                    <span className="max-w-[100px] truncate text-[11px] text-[#645847] dark:text-[#DED2B8]">
                      {img.fileName}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      aria-label={`Remove ${img.fileName}`}
                      className="text-[#9B442E] hover:opacity-80 dark:text-[#F3B59B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#DED2B8]">
                Special Instructions &amp; Illustration Notes
              </label>
              <textarea
                rows={3}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="Describe clothing, favorite toys, siblings, or dedicated message..."
                className={inputClass}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#645847] hover:text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-organic inline-flex items-center gap-1.5 rounded-lg bg-[#244B37] px-5 py-2 text-xs font-medium text-[#F7EFE0] transition-colors hover:bg-[#1B3A2A] disabled:opacity-60 dark:bg-[#3A6F52] dark:hover:bg-[#2E5A42]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {isSubmitting ? 'Submitting Order...' : 'Submit Book Request'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

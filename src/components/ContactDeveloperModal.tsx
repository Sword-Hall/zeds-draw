/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useState, useEffect } from 'react';
import { X, Sparkles, Send, CheckCircle2, ShieldCheck, LogIn } from 'lucide-react';
import { auth, signInWithGoogle, onAuthStateChanged } from '@/utils/firebase';

interface ContactDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactDeveloperModal({ isOpen, onClose }: ContactDeveloperModalProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [storyTheme, setStoryTheme] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setParentName(firebaseUser.displayName || '');
      }
    });
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    // Simulate sending order request to developer
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-[600px] rounded-2xl border border-[#E2DDD3] bg-white p-6 sm:p-8 shadow-xl dark:border-[#2A343D] dark:bg-[#182026]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5C635E] hover:bg-[#FAF9F6] dark:text-[#A7B0B7] dark:hover:bg-[#11161B]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B5E43] text-white dark:bg-[#4CA882] dark:text-[#11161B]">
            <Sparkles className="h-4 w-4" />
          </div>
          <h3 id="contact-modal-title" className="font-display text-xl font-normal text-[#1F2421] dark:text-[#F2EFE9]">
            Order Custom Story &amp; Book
          </h3>
        </div>
        <p className="font-prose text-xs text-[#5C635E] dark:text-[#A7B0B7] mb-6">
          Commission a personalized illustrated storybook featuring your child’s name, custom values, and custom illustrations crafted by the developer.
        </p>

        {!user ? (
          <div className="rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-6 text-center dark:border-[#2A343D] dark:bg-[#11161B]">
            <p className="font-prose text-sm text-[#5C635E] dark:text-[#A7B0B7] mb-4">
              Please sign in with your verified Gmail account to submit a custom storybook order request.
            </p>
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
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1B5E43] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In with Gmail</span>
            </button>
          </div>
        ) : isSubmitted ? (
          <div className="rounded-xl border border-[#1B5E43]/30 bg-[#1B5E43]/5 p-8 text-center dark:border-[#4CA882]/30 dark:bg-[#4CA882]/10">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#1B5E43] dark:text-[#4CA882]" />
            <h4 className="font-display mt-3 text-lg font-normal text-[#1F2421] dark:text-[#F2EFE9]">
              Order Request Received!
            </h4>
            <p className="font-prose mt-2 text-xs text-[#5C635E] dark:text-[#A7B0B7]">
              JazakAllah Khair, {parentName}! We have received your request for {childName}’s custom book. The developer will contact you at {user.email} shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false);
                onClose();
              }}
              className="mt-6 inline-flex items-center rounded-lg bg-[#1B5E43] px-5 py-2 text-xs font-medium text-white dark:bg-[#4CA882] dark:text-[#11161B]"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg bg-[#1B5E43]/5 px-3.5 py-2 text-xs text-[#1B5E43] dark:bg-[#4CA882]/10 dark:text-[#4CA882]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Ordering as Verified Gmail: <strong>{user.email}</strong></span>
            </div>

            <div>
              <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                Parent / Guardian Name *
              </label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="e.g. Fatima & Tariq"
                className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
              />
            </div>

            <div>
              <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                Child’s Name (for the Story) *
              </label>
              <input
                type="text"
                required
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="e.g. Zayd or Maryam (Age 6)"
                className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
              />
            </div>

            <div>
              <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                Story Theme / Moral / Setting *
              </label>
              <input
                type="text"
                required
                value={storyTheme}
                onChange={(e) => setStoryTheme(e.target.value)}
                placeholder="e.g. Planting a garden in Medina, sharing toys, bedtime gratitude"
                className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
              />
            </div>

            <div>
              <label className="font-ui block mb-1 text-xs font-medium text-[#5C635E] dark:text-[#A7B0B7]">
                Special Instructions &amp; Photo Notes
              </label>
              <textarea
                rows={3}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="Describe any custom details or illustrations you would like..."
                className="w-full rounded-lg border border-[#E2DDD3] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1F2421] focus:border-[#1B5E43] focus:outline-none dark:border-[#2A343D] dark:bg-[#11161B] dark:text-[#F2EFE9]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-medium text-[#5C635E] hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#A7B0B7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B5E43] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isSubmitting ? 'Sending Request...' : 'Submit Book Request'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

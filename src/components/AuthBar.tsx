import { useState, useEffect } from 'react';
import { LogIn, LogOut, ShieldCheck, User } from 'lucide-react';
import { auth, signInWithGoogle, signOutUser, onAuthStateChanged } from '@/utils/firebase';

interface AuthBarProps {
  onAuthChange?: (user: import('firebase/auth').User | null) => void;
}

export function AuthBar({ onAuthChange }: AuthBarProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (onAuthChange) onAuthChange(firebaseUser);
    });
    return () => unsubscribe();
  }, [onAuthChange]);

  const handleSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in with Google.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setError(null);
    setIsLoading(true);
    try {
      await signOutUser();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign out.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {user ? (
        <div className="flex items-center gap-2.5">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="h-7 w-7 rounded-full border border-[#E2DDD3] object-cover dark:border-[#2A343D]"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B5E43] text-xs font-semibold text-white dark:bg-[#4CA882] dark:text-[#11161B]">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          )}
          <div className="hidden sm:block text-left">
            <p className="font-ui text-xs font-semibold leading-tight text-[#1F2421] dark:text-[#F2EFE9]">
              {user.displayName || user.email}
            </p>
            <p className="font-ui text-[10px] text-[#1B5E43] dark:text-[#4CA882] flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>Verified Gmail</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleSignOut}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#5C635E] transition-colors hover:text-[#1F2421] dark:border-[#2A343D] dark:bg-[#182026] dark:text-[#A7B0B7] dark:hover:text-[#F2EFE9]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={isLoading}
          onClick={handleSignIn}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1B5E43] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#144834] dark:bg-[#4CA882] dark:text-[#11161B] dark:hover:bg-[#3D9370]"
        >
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign In with Gmail</span>
        </button>
      )}

      {error && (
        <span className="text-[11px] text-[#9A3412] dark:text-[#FBBF24]">
          {error}
        </span>
      )}
    </div>
  );
}

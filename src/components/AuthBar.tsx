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
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-lg border border-[#D4C3A3] object-cover dark:border-[#334137]"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#244B37] text-xs font-semibold text-[#FBF6EA] dark:bg-[#3A6F52] dark:text-[#F0E5C9]">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          )}
          <div className="hidden sm:block text-left">
            <p className="font-ui text-xs font-semibold leading-tight text-[#244B37] dark:text-[#F0E5C9]">
              {user.displayName || user.email}
            </p>
            <p className="font-ui text-[10px] text-[#516446] dark:text-[#879A78] flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>Verified Gmail</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleSignOut}
            className="btn-organic inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#645847] transition-colors hover:bg-[#F1ECE1] hover:text-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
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
          className="btn-organic inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#244B37] px-3.5 py-1.5 text-xs font-medium text-[#FBF6EA] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]"
        >
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign In with Gmail</span>
        </button>
      )}

      {error && (
        <span className="text-[11px] text-[#9B442E] dark:text-[#F3B59B]">
          {error}
        </span>
      )}
    </div>
  );
}

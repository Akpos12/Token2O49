import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

export const OWNER_EMAIL = 'alexwtchmn@gmail.com';

export function isAuthorizedOwner(user: User | null | undefined): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    (user.email || '').trim().toLowerCase() === OWNER_EMAIL
  );
}

interface AuthContextValue {
  user: User | null;
  isOwner: boolean;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        if (nextUser && !isAuthorizedOwner(nextUser)) {
          void firebaseSignOut(auth);
          setUser(null);
          setAuthError('Access denied. Only the site owner can sign in.');
          setAuthReady(true);
          return;
        }
        setUser(nextUser);
        setAuthReady(true);
      },
      (err) => {
        setAuthError(err.message || 'Unable to verify authentication status.');
        setAuthReady(true);
      }
    );
    return unsubscribe;
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedOwner(cred.user)) {
        await firebaseSignOut(auth);
        setUser(null);
        setAuthError('Access denied. Only the site owner is authorized to sign in.');
        return null;
      }
      setUser(cred.user);
      return cred.user;
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in window closed before completing login.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Allow popups for this site and try again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const signOut = async () => {
    setAuthError(null);
    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign out right now.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isOwner: isAuthorizedOwner(user),
        authReady,
        signingIn,
        authError,
        signInWithGoogle,
        signOut,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

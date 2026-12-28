import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  auth,
  googleProvider,
  testConnection,
} from '../lib/firebase';
import { ensureUserDocuments } from '../services/educonnectService';
import { UserPublicProfile } from '../types/educonnect';

export type SelectableAccountType = 'student' | 'instructor';

interface AuthContextValue {
  user: User | null;
  profile: UserPublicProfile | null;
  authReady: boolean;
  dbConnected: boolean | null;
  authError: string | null;
  roleNotice: string | null;
  signInWithGoogle: (requestedRole?: SelectableAccountType) => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
  clearRoleNotice: () => void;
  refreshProfile: () => Promise<void>;
  isAdmin: boolean;
  isInstructor: boolean;
  isStudent: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserPublicProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [roleNotice, setRoleNotice] = useState<string | null>(null);
  const pendingRoleRef = useRef<SelectableAccountType | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    testConnection().then((ok) => {
      if (mounted) setDbConnected(ok);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const syncUserProfile = async (
    firebaseUser: User,
    requestedRole?: SelectableAccountType
  ) => {
    const isOwnerAdmin =
      firebaseUser.emailVerified &&
      firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

    try {
      const p = await ensureUserDocuments({
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName || 'Utilisateur EduConnect',
        email: firebaseUser.email || '',
        emailVerified: firebaseUser.emailVerified,
        photoURL: firebaseUser.photoURL,
        requestedRole,
      });

      if (
        !isOwnerAdmin &&
        requestedRole &&
        p.role !== requestedRole
      ) {
        const currentLabel =
          p.role === 'instructor' ? 'Formateur' : 'Étudiant';
        const targetLabel =
          requestedRole === 'instructor' ? 'Formateur' : 'Étudiant';
        setRoleNotice(
          `Ce compte Google est déjà enregistré comme compte ${currentLabel}. Pour utiliser un compte ${targetLabel}, déconnectez-vous puis connectez-vous avec une autre adresse Google.`
        );
      } else {
        setRoleNotice(null);
      }

      setProfile(p);
    } catch (err) {
      console.error('Impossible de charger le profil Firestore :', err);
      setAuthError(
        'Connexion réussie, mais le profil Firestore n’a pas pu être chargé. Vérifiez votre connexion.'
      );
      setProfile({
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName || 'Utilisateur EduConnect',
        photoURL: firebaseUser.photoURL || undefined,
        role: isOwnerAdmin ? 'admin' : requestedRole || 'student',
      });
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const requested = pendingRoleRef.current;
        pendingRoleRef.current = undefined;
        await syncUserProfile(firebaseUser, requested);
      } else {
        setProfile(null);
        setRoleNotice(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async (requestedRole?: SelectableAccountType) => {
    setAuthError(null);
    setRoleNotice(null);
    pendingRoleRef.current = requestedRole;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      pendingRoleRef.current = undefined;
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'La fenêtre de connexion a été bloquée par le navigateur. Autorisez les pop-ups pour ce site.'
        );
        return;
      }
      setAuthError('La connexion Google a échoué. Veuillez réessayer.');
    }
  };

  const logout = async () => {
    setAuthError(null);
    setRoleNotice(null);
    await signOut(auth);
  };

  const refreshProfile = async () => {
    if (auth.currentUser) {
      await syncUserProfile(auth.currentUser);
    }
  };

  const isAdmin =
    Boolean(
      user?.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL
    );
  const isInstructor = !isAdmin && profile?.role === 'instructor';
  const isStudent = !isAdmin && profile?.role === 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        dbConnected,
        authError,
        roleNotice,
        signInWithGoogle,
        logout,
        clearAuthError: () => setAuthError(null),
        clearRoleNotice: () => setRoleNotice(null),
        refreshProfile,
        isAdmin,
        isInstructor,
        isStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans AuthProvider');
  }
  return ctx;
}

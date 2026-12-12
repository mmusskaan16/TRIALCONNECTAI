import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { UserClinicalProfile } from '../data/trials';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  profile: UserClinicalProfile | null;
  displayName: string;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateClinicalProfile: (updates: UserClinicalProfile & { displayName?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function formatAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes before trying again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password authentication is not yet enabled in the Firebase console for this project. Please enable the Email/Password sign-in provider in Firebase Authentication settings.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to authentication. Please check your connection.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserClinicalProfile | null>(null);
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setDisplayName('');
        setAuthReady(true);
        return;
      }

      const fallbackName =
        firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Patient User';
      setDisplayName(fallbackName);

      const userPath = `users/${firebaseUser.uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (snap.exists()) {
          const data = snap.data();
          setDisplayName((data.displayName as string) || fallbackName);
          setProfile({
            conditionFocus: (data.conditionFocus as string) || '',
            ageGroup: (data.ageGroup as string) || '',
            biomarkerNotes: (data.biomarkerNotes as string) || '',
            locationCity: (data.locationCity as string) || '',
            travelRadiusMiles:
              typeof data.travelRadiusMiles === 'number' ? data.travelRadiusMiles : 50,
          });
        } else {
          await setDoc(doc(db, 'users', firebaseUser.uid), {
            uid: firebaseUser.uid,
            email: (firebaseUser.email || 'user@trialconnect.ai').slice(0, 254),
            displayName: fallbackName.slice(0, 100),
            conditionFocus: '',
            ageGroup: '18–64',
            biomarkerNotes: '',
            locationCity: '',
            travelRadiusMiles: 50,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile({
            conditionFocus: '',
            ageGroup: '18–64',
            biomarkerNotes: '',
            locationCity: '',
            travelRadiusMiles: 50,
          });
        }
      } catch (err) {
        console.warn('Could not load Firestore profile yet:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signUp = async (email: string, password: string, name: string) => {
    const cleanName = name.trim() || email.split('@')[0] || 'Patient User';
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: cleanName.slice(0, 100) });

    try {
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        email: (cred.user.email || email.trim()).slice(0, 254),
        displayName: cleanName.slice(0, 100),
        conditionFocus: '',
        ageGroup: '18–64',
        biomarkerNotes: '',
        locationCity: '',
        travelRadiusMiles: 50,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${cred.user.uid}`);
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const updateClinicalProfile = async (
    updates: UserClinicalProfile & { displayName?: string }
  ) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    const nextDisplayName = (updates.displayName ?? displayName).trim().slice(0, 100) || 'Patient User';
    const payload = {
      displayName: nextDisplayName,
      conditionFocus: (updates.conditionFocus ?? '').slice(0, 200),
      ageGroup: (updates.ageGroup ?? '18–64').slice(0, 40),
      biomarkerNotes: (updates.biomarkerNotes ?? '').slice(0, 300),
      locationCity: (updates.locationCity ?? '').slice(0, 120),
      travelRadiusMiles: Math.max(0, Math.min(25000, Number(updates.travelRadiusMiles ?? 50))),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'users', user.uid), payload, { merge: true });
      setDisplayName(nextDisplayName);
      setProfile({
        conditionFocus: payload.conditionFocus,
        ageGroup: payload.ageGroup,
        biomarkerNotes: payload.biomarkerNotes,
        locationCity: payload.locationCity,
        travelRadiusMiles: payload.travelRadiusMiles,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        profile,
        displayName,
        signIn,
        signUp,
        resetPassword,
        signOut,
        updateClinicalProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

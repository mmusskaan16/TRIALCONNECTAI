import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { computePersonalizedMatchScore, type ClinicalTrial } from '../data/trials';

export interface SavedTrialRecord {
  uid: string;
  nctId: string;
  title: string;
  condition: string;
  phase: string;
  status: string;
  matchScore: number;
  personalNote?: string;
}

interface TrialsContextValue {
  savedTrials: SavedTrialRecord[];
  loadingSaved: boolean;
  isSaved: (nctId: string) => boolean;
  toggleSaveTrial: (trial: ClinicalTrial) => Promise<void>;
  updateTrialNote: (nctId: string, personalNote: string) => Promise<void>;
}

const TrialsContext = createContext<TrialsContextValue | null>(null);

export function TrialsProvider({ children }: { children: ReactNode }) {
  const { user, authReady, profile } = useAuth();
  const [savedTrials, setSavedTrials] = useState<SavedTrialRecord[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) {
      setSavedTrials([]);
      setLoadingSaved(false);
      return;
    }

    setLoadingSaved(true);
    const path = `users/${uid}/savedTrials`;
    const q = query(collection(db, path), where('uid', '==', uid), limit(50));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: SavedTrialRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            uid: String(data.uid || uid),
            nctId: String(data.nctId || d.id),
            title: String(data.title || ''),
            condition: String(data.condition || ''),
            phase: String(data.phase || ''),
            status: String(data.status || ''),
            matchScore: Number(data.matchScore ?? 0),
            personalNote: typeof data.personalNote === 'string' ? data.personalNote : '',
          };
        });
        setSavedTrials(items);
        setLoadingSaved(false);
      },
      (err) => {
        setLoadingSaved(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  const isSaved = (nctId: string) => savedTrials.some((t) => t.nctId === nctId);

  const toggleSaveTrial = async (trial: ClinicalTrial) => {
    if (!uid) return;
    const docPath = `users/${uid}/savedTrials/${trial.nctId}`;
    const ref = doc(db, 'users', uid, 'savedTrials', trial.nctId);

    try {
      if (isSaved(trial.nctId)) {
        await deleteDoc(ref);
      } else {
        const { score } = computePersonalizedMatchScore(trial, profile);
        await setDoc(ref, {
          uid,
          nctId: trial.nctId,
          title: trial.shortTitle.slice(0, 300),
          condition: trial.condition.slice(0, 160),
          phase: trial.phase.slice(0, 40),
          status: trial.status.slice(0, 60),
          matchScore: score,
          personalNote: '',
          savedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  };

  const updateTrialNote = async (nctId: string, personalNote: string) => {
    if (!uid) return;
    const docPath = `users/${uid}/savedTrials/${nctId}`;
    const ref = doc(db, 'users', uid, 'savedTrials', nctId);
    try {
      await updateDoc(ref, {
        personalNote: personalNote.slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  };

  return (
    <TrialsContext.Provider
      value={{ savedTrials, loadingSaved, isSaved, toggleSaveTrial, updateTrialNote }}
    >
      {children}
    </TrialsContext.Provider>
  );
}

export function useTrials() {
  const ctx = useContext(TrialsContext);
  if (!ctx) {
    throw new Error('useTrials must be used within TrialsProvider');
  }
  return ctx;
}

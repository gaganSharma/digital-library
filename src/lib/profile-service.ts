import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase-client";
import type {
  BookmarkItem,
  ReaderPreferences,
  ReadingState,
  UserProfile,
} from "./types";

export const DEFAULT_READER_PREFERENCES: ReaderPreferences = {
  theme: "light",
  fontSize: 18,
  fontFamily: "serif",
};

const LOCAL_PREFS_KEY = "digital-library:reader-prefs";

export function loadLocalPreferences(): ReaderPreferences {
  if (typeof window === "undefined") return DEFAULT_READER_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(LOCAL_PREFS_KEY);
    if (!raw) return DEFAULT_READER_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<ReaderPreferences>;
    return {
      theme: parsed.theme === "sepia" || parsed.theme === "dark" ? parsed.theme : "light",
      fontSize: typeof parsed.fontSize === "number" ? parsed.fontSize : 18,
      fontFamily:
        parsed.fontFamily === "sans" || parsed.fontFamily === "mono"
          ? parsed.fontFamily
          : "serif",
    };
  } catch {
    return DEFAULT_READER_PREFERENCES;
  }
}

export function saveLocalPreferences(prefs: ReaderPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function updateUserProfileFields(
  uid: string,
  updates: {
    displayName?: string;
    preferences?: ReaderPreferences;
  }
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await updateDoc(doc(db, "users", uid), {
    ...updates,
    updatedAt: Date.now(),
  });
}

export async function fetchReadingState(
  uid: string,
  bookId: string
): Promise<ReadingState | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, "users", uid, "readingState", bookId));
  if (!snap.exists()) return null;
  return snap.data() as ReadingState;
}

export async function fetchAllReadingStates(
  uid: string
): Promise<Record<string, ReadingState>> {
  const db = getFirebaseDb();
  if (!db) return {};
  const snaps = await getDocs(collection(db, "users", uid, "readingState"));
  const result: Record<string, ReadingState> = {};
  snaps.forEach((docSnap) => {
    result[docSnap.id] = docSnap.data() as ReadingState;
  });
  return result;
}

export async function saveReadingProgress(
  uid: string,
  bookId: string,
  patch: {
    percentage: number;
    page?: number;
    totalPages?: number;
    cfi?: string;
    bookmarks?: BookmarkItem[];
  }
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  const ref = doc(db, "users", uid, "readingState", bookId);
  const existing = await getDoc(ref);
  const bookmarks =
    patch.bookmarks ??
    (existing.exists() ? ((existing.data() as ReadingState).bookmarks ?? []) : []);

  await setDoc(
    ref,
    {
      bookId,
      lastOpenedAt: Date.now(),
      percentage: patch.percentage,
      ...(patch.page !== undefined ? { page: patch.page } : {}),
      ...(patch.totalPages !== undefined ? { totalPages: patch.totalPages } : {}),
      ...(patch.cfi !== undefined ? { cfi: patch.cfi } : {}),
      bookmarks,
    },
    { merge: true }
  );
}

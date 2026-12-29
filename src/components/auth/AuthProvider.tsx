"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  onIdTokenChanged,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase-client";
import {
  DEFAULT_READER_PREFERENCES,
  ensureUserProfileInFirestore,
  fetchUserProfile,
  loadLocalPreferences,
  saveLocalPreferences,
  updateUserProfileFields,
} from "@/lib/profile-service";
import { getAccessTier, normalizeRole } from "@/lib/rbac";
import type {
  AccessTier,
  AuthRole,
  ReaderPreferences,
  UserProfile,
} from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  role: AuthRole | null;
  tier: AccessTier;
  profile: UserProfile | null;
  preferences: ReaderPreferences;
  loading: boolean;
  firebaseReady: boolean;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updatePreferences: (prefs: ReaderPreferences) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const firebaseReady = isFirebaseClientConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AuthRole | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [preferences, setPreferences] = useState<ReaderPreferences>(() =>
    loadLocalPreferences()
  );
  const [loading, setLoading] = useState<boolean>(firebaseReady);

  const syncSignedInUser = useCallback(async (firebaseUser: User) => {
    try {
      let tokenResult = await firebaseUser.getIdTokenResult();
      let token = tokenResult.token;

      const bootstrapRes = await fetch("/api/auth/bootstrap", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (bootstrapRes.ok) {
        const bootstrapData = (await bootstrapRes.json()) as {
          role?: AuthRole;
          claimUpdated?: boolean;
        };
        if (bootstrapData.claimUpdated) {
          token = await firebaseUser.getIdToken(true);
          tokenResult = await firebaseUser.getIdTokenResult();
        }
      }

      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
      });

      const resolvedRole = normalizeRole(tokenResult.claims.role);
      setRole(resolvedRole);

      const fallbackName =
        firebaseUser.displayName ??
        (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Reader");

      let loadedProfile = await fetchUserProfile(firebaseUser.uid).catch(
        () => null
      );

      if (!loadedProfile) {
        loadedProfile = await ensureUserProfileInFirestore({
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? "",
          displayName: fallbackName,
          photoURL: firebaseUser.photoURL ?? null,
          role: resolvedRole,
        }).catch(() => null);
      }

      if (loadedProfile) {
        setProfile({ ...loadedProfile, role: resolvedRole });
        if (loadedProfile.preferences) {
          setPreferences(loadedProfile.preferences);
          saveLocalPreferences(loadedProfile.preferences);
        }
      } else {
        const fallbackProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? "",
          displayName: fallbackName,
          photoURL: firebaseUser.photoURL ?? null,
          role: resolvedRole,
          preferences: loadLocalPreferences(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setProfile(fallbackProfile);
      }
    } catch (err) {
      console.error("Failed to sync Firebase auth state:", err);
      setRole("user");
    }
  }, []);

  useEffect(() => {
    if (!firebaseReady) {
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }

    let lastBootstrappedUid: string | null = null;

    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        lastBootstrappedUid = null;
        setUser(null);
        setRole(null);
        setProfile(null);
        setPreferences(loadLocalPreferences());
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      if (lastBootstrappedUid !== firebaseUser.uid) {
        lastBootstrappedUid = firebaseUser.uid;
        await syncSignedInUser(firebaseUser);
      } else {
        const tokenResult = await firebaseUser.getIdTokenResult();
        setRole(normalizeRole(tokenResult.claims.role));
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseReady, syncSignedInUser]);

  const signOutUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await firebaseSignOut(auth);
    }
    await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
    setUser(null);
    setRole(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const loaded = await fetchUserProfile(user.uid).catch(() => null);
    if (loaded) {
      setProfile((prev) => ({
        ...loaded,
        role: prev?.role ?? loaded.role,
      }));
    }
  }, [user]);

  const updatePreferences = useCallback(
    async (nextPrefs: ReaderPreferences) => {
      setPreferences(nextPrefs);
      saveLocalPreferences(nextPrefs);
      if (user) {
        setProfile((prev) =>
          prev ? { ...prev, preferences: nextPrefs, updatedAt: Date.now() } : prev
        );
        await updateUserProfileFields(user.uid, { preferences: nextPrefs }).catch(
          (err) => console.error("Failed to save preferences to Firestore:", err)
        );
      }
    },
    [user]
  );

  const tier = getAccessTier(role);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role,
      tier,
      profile,
      preferences: preferences ?? DEFAULT_READER_PREFERENCES,
      loading,
      firebaseReady,
      signOutUser,
      refreshProfile,
      updatePreferences,
    }),
    [
      user,
      role,
      tier,
      profile,
      preferences,
      loading,
      firebaseReady,
      signOutUser,
      refreshProfile,
      updatePreferences,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return ctx;
}

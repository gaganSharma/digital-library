"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail, updateProfile } from "firebase/auth";
import {
  Bookmark,
  BookOpen,
  Check,
  KeyRound,
  LogOut,
  Shield,
  Sliders,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { BOOKS_CATALOG } from "@/lib/books-catalog";
import { getFirebaseAuth } from "@/lib/firebase-client";
import {
  fetchAllReadingStates,
  updateUserProfileFields,
} from "@/lib/profile-service";
import { ROLE_META } from "@/lib/rbac";
import type {
  ReaderFontFamily,
  ReaderTheme,
  ReadingState,
} from "@/lib/types";

export default function ProfilePage() {
  const {
    user,
    tier,
    profile,
    preferences,
    loading,
    signOutUser,
    refreshProfile,
    updatePreferences,
  } = useAuth();

  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftPrefs, setDraftPrefs] = useState<{
    theme?: ReaderTheme;
    fontSize?: number;
    fontFamily?: ReaderFontFamily;
  }>({});
  const [readingStates, setReadingStates] = useState<Record<string, ReadingState>>(
    {}
  );
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const displayName = draftName ?? profile?.displayName ?? "";
  const theme = draftPrefs.theme ?? preferences.theme;
  const fontSize = draftPrefs.fontSize ?? preferences.fontSize;
  const fontFamily = draftPrefs.fontFamily ?? preferences.fontFamily;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchAllReadingStates(user.uid)
      .then((data) => {
        if (!cancelled) setReadingStates(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
        Loading your profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <UserIcon className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Sign in to view your Profile
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Guests (`no-user`) can read Public books without an account. Sign in to
            unlock Local collection books, profile settings, and synced bookmarks.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Sign In
            </Link>
            <Link
              href="/library"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse Public Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const roleInfo = ROLE_META[tier];
  const stateList = Object.values(readingStates);
  const totalBookmarks = stateList.reduce(
    (sum, s) => sum + (s.bookmarks?.length ?? 0),
    0
  );
  const recentReads = [...stateList]
    .sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0))
    .slice(0, 4);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const trimmed = displayName.trim() || "Reader";
      await updateProfile(user, { displayName: trimmed }).catch(() => {});
      await updateUserProfileFields(user.uid, {
        email: user.email ?? "",
        displayName: trimmed,
        photoURL: user.photoURL ?? null,
      });
      await updatePreferences({ theme, fontSize, fontFamily });
      await refreshProfile();
      setStatusMsg("Profile and reader preferences saved to Firestore.");
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Firestore write failed";
      setStatusMsg(
        `Could not save to Firestore (${detail}). Ensure Cloud Firestore API is enabled and rules are published.`
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordReset() {
    const auth = getFirebaseAuth();
    if (!auth || !user?.email) return;
    try {
      await sendPasswordResetEmail(auth, user.email);
      setStatusMsg(`Password reset link sent to ${user.email}.`);
    } catch {
      setStatusMsg("Unable to send password reset email right now.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your account details, RBAC access tier, and default reading preferences.
          </p>
        </div>
        <button
          type="button"
          onClick={signOutUser}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Account & Role Summary */}
        <div className="space-y-6 md:col-span-1">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-lg font-semibold text-white">
                {(profile?.displayName || user.email || "R")[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {profile?.displayName || user.displayName || "Reader"}
                </p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  RBAC Role
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleInfo.badgeClass}`}
                >
                  <Shield className="h-3 w-3" />
                  {roleInfo.shortLabel}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                <strong>Scope:</strong> {roleInfo.intendedScope}
              </p>
              <p className="mt-1 text-xs text-slate-500">{roleInfo.currentNote}</p>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handlePasswordReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Send password reset email
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Reading Snapshot
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <BookOpen className="h-3.5 w-3.5" />
                  Started
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {stateList.length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Bookmark className="h-3.5 w-3.5" />
                  Bookmarks
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {totalBookmarks}
                </p>
              </div>
            </div>

            {recentReads.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-500">
                  Recently Opened
                </p>
                {recentReads.map((state) => {
                  const book = BOOKS_CATALOG.find((b) => b.id === state.bookId);
                  if (!book) return null;
                  return (
                    <Link
                      key={state.bookId}
                      href={`/read/${book.id}`}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs hover:bg-slate-50"
                    >
                      <span className="truncate font-medium text-slate-800">
                        {book.title}
                      </span>
                      <span className="ml-2 shrink-0 text-slate-500">
                        {Math.round(state.percentage)}%
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Profile & Reader Preferences Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-2"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <Sliders className="h-4 w-4 text-slate-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Account &amp; Default Reader Settings
            </h2>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Your display name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Email (read-only)
              </label>
              <input
                type="email"
                disabled
                value={user.email ?? ""}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Default Reader Theme
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["light", "sepia", "dark"] as ReaderTheme[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setDraftPrefs((p) => ({ ...p, theme: opt }))
                      }
                      className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition ${
                        theme === opt
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  EPUB Font Family
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["serif", "sans", "mono"] as ReaderFontFamily[]).map(
                    (font) => (
                      <button
                        key={font}
                        type="button"
                        onClick={() =>
                          setDraftPrefs((p) => ({ ...p, fontFamily: font }))
                        }
                        className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition ${
                          fontFamily === font
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {font}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Default EPUB Font Size</span>
                <span>{fontSize}px</span>
              </div>
              <input
                type="range"
                min={14}
                max={26}
                step={1}
                value={fontSize}
                onChange={(e) =>
                  setDraftPrefs((p) => ({
                    ...p,
                    fontSize: Number(e.target.value),
                  }))
                }
                className="w-full accent-slate-900"
              />
            </div>

            {statusMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <Check className="h-4 w-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, BookOpen, Lock } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getBookById } from "@/lib/books-catalog";
import { fetchReadingState, saveReadingProgress } from "@/lib/profile-service";
import { canAccessBook } from "@/lib/rbac";
import type { BookmarkItem, ReadingState } from "@/lib/types";

const PdfReader = dynamic(
  () => import("./PdfReader").then((mod) => mod.PdfReader),
  { ssr: false }
);

const EpubReader = dynamic(
  () => import("./EpubReader").then((mod) => mod.EpubReader),
  { ssr: false }
);

export function ReaderWorkspace({ bookId }: { bookId: string }) {
  const { user, tier, preferences, loading: authLoading, updatePreferences } =
    useAuth();
  const book = getBookById(bookId);

  const [initialState, setInitialState] = useState<ReadingState | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [stateLoaded, setStateLoaded] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestProgressRef = useRef<{
    percentage: number;
    page?: number;
    totalPages?: number;
    cfi?: string;
  }>({ percentage: 0 });

  useEffect(() => {
    let cancelled = false;

    async function loadState() {
      if (!book || !user || !canAccessBook(book.scope, tier)) {
        if (!cancelled) {
          setInitialState(null);
          setBookmarks([]);
          setStateLoaded(true);
        }
        return;
      }

      const loaded = await fetchReadingState(user.uid, book.id).catch(
        () => null
      );
      if (!cancelled) {
        setInitialState(loaded);
        setBookmarks(loaded?.bookmarks ?? []);
        setStateLoaded(true);
      }
    }

    if (!authLoading) {
      loadState();
    }

    return () => {
      cancelled = true;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [book, user, tier, authLoading]);

  const handleProgressChange = useCallback(
    (data: {
      percentage: number;
      page?: number;
      totalPages?: number;
      cfi?: string;
    }) => {
      latestProgressRef.current = data;
      if (!user || !book) return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveReadingProgress(user.uid, book.id, data).catch(() => {});
      }, 600);
    },
    [user, book]
  );

  const handleBookmarksChange = useCallback(
    (nextBookmarks: BookmarkItem[]) => {
      setBookmarks(nextBookmarks);
      if (!user || !book) return;
      saveReadingProgress(user.uid, book.id, {
        ...latestProgressRef.current,
        bookmarks: nextBookmarks,
      }).catch(() => {});
    },
    [user, book]
  );

  if (!book) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
          <BookOpen className="mx-auto h-10 w-10 text-slate-400" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Book not found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            The requested title could not be found in the library catalog.
          </p>
          <Link
            href="/library"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Library
          </Link>
        </div>
      </div>
    );
  }

  if (authLoading || !stateLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Preparing reader...
      </div>
    );
  }

  if (!canAccessBook(book.scope, tier)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Local Collection Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            <strong>{book.title}</strong> belongs to the Local collection.
            Guest visitors (`no-user`) can read Public books only. Sign in with a
            User, Admin, or Super Admin account to open this title.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Sign In
            </Link>
            <Link
              href="/library"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse Public Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (book.format === "pdf") {
    return (
      <PdfReader
        book={book}
        theme={preferences.theme}
        onThemeChange={(theme) => updatePreferences({ ...preferences, theme })}
        initialPage={initialState?.page ?? 1}
        bookmarks={bookmarks}
        isSignedIn={Boolean(user)}
        onProgressChange={handleProgressChange}
        onBookmarksChange={handleBookmarksChange}
      />
    );
  }

  return (
    <EpubReader
      book={book}
      preferences={preferences}
      onPreferencesChange={updatePreferences}
      initialCfi={initialState?.cfi}
      bookmarks={bookmarks}
      isSignedIn={Boolean(user)}
      onProgressChange={handleProgressChange}
      onBookmarksChange={handleBookmarksChange}
    />
  );
}

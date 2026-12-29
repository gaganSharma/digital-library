"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Globe, Lock, Shield } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { BookCard } from "@/components/library/BookCard";
import { LibraryToolbar } from "@/components/library/LibraryToolbar";
import { BOOKS_CATALOG } from "@/lib/books-catalog";
import { fetchAllReadingStates } from "@/lib/profile-service";
import { canAccessBook, hasLocalAccess, ROLE_META } from "@/lib/rbac";
import type { BookFormat, BookScope, ReadingState } from "@/lib/types";

export default function LibraryPage() {
  const { user, tier } = useAuth();
  const [search, setSearch] = useState("");
  const [formatFilter, setFormatFilter] = useState<"all" | BookFormat>("all");
  const [scopeFilter, setScopeFilter] = useState<"all" | BookScope>("all");
  const [readingStates, setReadingStates] = useState<
    Record<string, ReadingState>
  >({});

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

  const activeReadingStates = user ? readingStates : {};

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BOOKS_CATALOG.filter((book) => {
      if (formatFilter !== "all" && book.format !== formatFilter) return false;
      if (scopeFilter !== "all" && book.scope !== scopeFilter) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, formatFilter, scopeFilter]);

  const publicBooks = filteredBooks.filter((b) => b.scope === "public");
  const localBooks = filteredBooks.filter((b) => b.scope === "local");
  const roleInfo = ROLE_META[tier];
  const unlockedLocal = hasLocalAccess(tier);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Header & Access Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Digital Library
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse curated PDF and EPUB books separated by Public and Local
            collection access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${roleInfo.badgeClass}`}
          >
            <Shield className="h-3.5 w-3.5" />
            {roleInfo.label}: {roleInfo.intendedScope}
          </span>
        </div>
      </div>

      {!unlockedLocal && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Guest Mode (`no-user`) — Public Books Only
              </p>
              <p className="text-xs text-amber-900/90">
                You can open and read all Public titles immediately. Sign in with
                a User, Admin, or Super Admin account to unlock Local books and
                save progress.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-center text-xs font-semibold text-white hover:bg-slate-800"
          >
            Sign In
          </Link>
        </div>
      )}

      <LibraryToolbar
        search={search}
        onSearchChange={setSearch}
        formatFilter={formatFilter}
        onFormatChange={setFormatFilter}
        scopeFilter={scopeFilter}
        onScopeChange={setScopeFilter}
      />

      {/* Public Books Section */}
      {scopeFilter !== "local" && (
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-emerald-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Public Books
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                {publicBooks.length}
              </span>
            </div>
            <span className="text-xs text-slate-500">
              Open to everyone (`no-user` + signed-in roles)
            </span>
          </div>

          {publicBooks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No Public books match your current filter.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {publicBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  locked={!canAccessBook(book.scope, tier)}
                  readingState={activeReadingStates[book.id]}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Local Books Section */}
      {scopeFilter !== "public" && (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-amber-700" />
              <h2 className="text-lg font-bold text-slate-900">Local Books</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {localBooks.length}
              </span>
            </div>
            <span className="text-xs text-slate-500">
              Requires `user`, `admin`, or `super_admin`
            </span>
          </div>

          {localBooks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No Local books match your current filter.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {localBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  locked={!canAccessBook(book.scope, tier)}
                  readingState={activeReadingStates[book.id]}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

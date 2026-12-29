"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Lock } from "lucide-react";
import type { BookCatalogItem, ReadingState } from "@/lib/types";

interface BookCardProps {
  book: BookCatalogItem;
  locked: boolean;
  readingState?: ReadingState;
}

export function BookCard({ book, locked, readingState }: BookCardProps) {
  const progress = readingState ? Math.round(readingState.percentage) : 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md">
      {/* Generated Cover Banner */}
      <div
        className={`relative flex h-36 flex-col justify-between bg-gradient-to-br ${book.accentColor} p-5 text-white`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide backdrop-blur-xs">
            {book.format === "pdf" ? (
              <FileText className="h-3 w-3" />
            ) : (
              <BookOpen className="h-3 w-3" />
            )}
            {book.format}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              book.scope === "public"
                ? "bg-emerald-950/30 text-emerald-50"
                : "bg-slate-950/40 text-amber-100"
            }`}
          >
            {locked && <Lock className="h-3 w-3" />}
            {book.scope === "public" ? "Public" : "Local"}
          </span>
        </div>

        <div>
          <h3 className="line-clamp-2 text-lg font-bold leading-snug">
            {book.title}
          </h3>
          <p className="mt-0.5 text-xs text-white/85">{book.author}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
            {book.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {book.pagesOrChaptersLabel}
            </span>
            {book.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          {!locked && progress > 0 && (
            <div className="mb-3">
              <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                <span>Reading progress</span>
                <span className="font-medium text-slate-700">{progress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-slate-900"
                  style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
                />
              </div>
            </div>
          )}

          {locked ? (
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Lock className="h-4 w-4" />
              Sign In to Read Local Book
            </Link>
          ) : (
            <Link
              href={`/read/${book.id}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <span>{progress > 0 ? "Continue Reading" : "Open Reader"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  BookmarkPlus,
  List,
  Moon,
  PanelLeftClose,
  Sun,
  Trash2,
} from "lucide-react";
import type {
  BookCatalogItem,
  BookmarkItem,
  ReaderTheme,
} from "@/lib/types";

export interface TocEntry {
  id: string;
  label: string;
  href?: string;
  page?: number;
}

interface ReaderShellProps {
  book: BookCatalogItem;
  theme: ReaderTheme;
  onThemeChange: (theme: ReaderTheme) => void;
  percentage: number;
  statusLabel: string;
  toc: TocEntry[];
  onSelectToc: (entry: TocEntry) => void;
  bookmarks: BookmarkItem[];
  onAddBookmark: () => void;
  onSelectBookmark: (bm: BookmarkItem) => void;
  onRemoveBookmark: (id: string) => void;
  isSignedIn: boolean;
  toolbarExtra?: React.ReactNode;
  children: React.ReactNode;
}

const THEME_CLASSES: Record<
  ReaderTheme,
  { shell: string; bar: string; sidebar: string; border: string; muted: string }
> = {
  light: {
    shell: "bg-slate-100 text-slate-900",
    bar: "bg-white text-slate-900",
    sidebar: "bg-white text-slate-900",
    border: "border-slate-200",
    muted: "text-slate-500",
  },
  sepia: {
    shell: "bg-[#efe7d6] text-[#3d3122]",
    bar: "bg-[#f6efe0] text-[#3d3122]",
    sidebar: "bg-[#f6efe0] text-[#3d3122]",
    border: "border-[#dfd3bc]",
    muted: "text-[#78664e]",
  },
  dark: {
    shell: "bg-slate-950 text-slate-100",
    bar: "bg-slate-900 text-slate-100",
    sidebar: "bg-slate-900 text-slate-100",
    border: "border-slate-800",
    muted: "text-slate-400",
  },
};

export function ReaderShell({
  book,
  theme,
  onThemeChange,
  percentage,
  statusLabel,
  toc,
  onSelectToc,
  bookmarks,
  onAddBookmark,
  onSelectBookmark,
  onRemoveBookmark,
  isSignedIn,
  toolbarExtra,
  children,
}: ReaderShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<"toc" | "bookmarks">("toc");
  const styles = THEME_CLASSES[theme];

  return (
    <div className={`flex h-screen flex-col overflow-hidden ${styles.shell}`}>
      {/* Top Reader Bar */}
      <header
        className={`flex h-14 shrink-0 items-center justify-between gap-3 border-b px-3 sm:px-4 ${styles.bar} ${styles.border}`}
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/library"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:opacity-80 ${styles.border}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Library</span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:opacity-80 ${styles.border}`}
            title="Contents & Bookmarks"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-3.5 w-3.5" />
            ) : (
              <List className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">Contents</span>
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">{book.title}</h1>
            <p className={`truncate text-[11px] ${styles.muted}`}>
              {book.author} • {book.format.toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {toolbarExtra}

          <button
            type="button"
            onClick={onAddBookmark}
            title="Add bookmark at current location"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:opacity-80 ${styles.border}`}
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Bookmark</span>
          </button>

          {/* Theme Switcher */}
          <div
            className={`inline-flex items-center rounded-lg border p-0.5 ${styles.border}`}
          >
            <button
              type="button"
              onClick={() => onThemeChange("light")}
              title="Light theme"
              className={`rounded-md px-2 py-1 text-xs ${
                theme === "light"
                  ? "bg-slate-900 text-white"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onThemeChange("sepia")}
              title="Sepia theme"
              className={`rounded-md px-2 py-1 text-xs font-medium ${
                theme === "sepia"
                  ? "bg-[#7c5d38] text-white"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              Sepia
            </button>
            <button
              type="button"
              onClick={() => onThemeChange("dark")}
              title="Dark theme"
              className={`rounded-md px-2 py-1 text-xs ${
                theme === "dark"
                  ? "bg-slate-100 text-slate-900"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Reader Body + Collapsible Sidebar */}
      <div className="relative flex flex-1 overflow-hidden">
        {sidebarOpen && (
          <aside
            className={`z-20 flex w-72 shrink-0 flex-col border-r ${styles.sidebar} ${styles.border}`}
          >
            <div className={`grid grid-cols-2 border-b p-1 text-xs font-medium ${styles.border}`}>
              <button
                type="button"
                onClick={() => setSidebarTab("toc")}
                className={`rounded-md py-1.5 ${
                  sidebarTab === "toc"
                    ? "bg-slate-900 text-white dark:bg-slate-100"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                Contents ({toc.length})
              </button>
              <button
                type="button"
                onClick={() => setSidebarTab("bookmarks")}
                className={`rounded-md py-1.5 ${
                  sidebarTab === "bookmarks"
                    ? "bg-slate-900 text-white dark:bg-slate-100"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                Bookmarks ({bookmarks.length})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {sidebarTab === "toc" ? (
                toc.length === 0 ? (
                  <p className={`p-2 text-xs ${styles.muted}`}>
                    No table of contents entries found.
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {toc.map((entry) => (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectToc(entry);
                            if (window.innerWidth < 768) setSidebarOpen(false);
                          }}
                          className="w-full rounded-lg px-2.5 py-2 text-left text-xs font-medium transition hover:bg-black/5"
                        >
                          {entry.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )
              ) : bookmarks.length === 0 ? (
                <div className={`p-3 text-xs ${styles.muted}`}>
                  <Bookmark className="mb-2 h-4 w-4 opacity-70" />
                  <p>No bookmarks yet. Click Bookmark in the top bar to save a spot.</p>
                  {!isSignedIn && (
                    <p className="mt-2">
                      Guest bookmarks remain in memory for this session. Sign in to
                      sync across visits.
                    </p>
                  )}
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {bookmarks.map((bm) => (
                    <li
                      key={bm.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs ${styles.border}`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectBookmark(bm)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate font-medium">{bm.label}</p>
                        <p className={`text-[11px] ${styles.muted}`}>
                          {new Date(bm.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveBookmark(bm.id)}
                        title="Remove bookmark"
                        className="rounded p-1 opacity-60 hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        )}

        <div className="relative flex-1 overflow-hidden">{children}</div>
      </div>

      {/* Bottom Status & Progress Bar */}
      <footer
        className={`flex h-9 shrink-0 items-center justify-between gap-4 border-t px-4 text-xs ${styles.bar} ${styles.border}`}
      >
        <span className={styles.muted}>{statusLabel}</span>
        <div className="flex items-center gap-3">
          <div className="hidden h-1.5 w-32 overflow-hidden rounded-full bg-black/10 sm:block">
            <div
              className="h-full rounded-full bg-current transition-all"
              style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
            />
          </div>
          <span className="font-medium">{Math.round(percentage)}%</span>
        </div>
      </footer>
    </div>
  );
}

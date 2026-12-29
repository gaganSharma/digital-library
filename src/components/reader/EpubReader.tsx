"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import type { Book as EpubBook, NavItem, Rendition } from "epubjs";
import type {
  BookCatalogItem,
  BookmarkItem,
  ReaderFontFamily,
  ReaderPreferences,
  ReaderTheme,
} from "@/lib/types";
import { ReaderShell, type TocEntry } from "./ReaderShell";

interface EpubReaderProps {
  book: BookCatalogItem;
  preferences: ReaderPreferences;
  onPreferencesChange: (next: ReaderPreferences) => void;
  initialCfi?: string;
  bookmarks: BookmarkItem[];
  isSignedIn: boolean;
  onProgressChange: (data: { percentage: number; cfi: string }) => void;
  onBookmarksChange: (bookmarks: BookmarkItem[]) => void;
}

const FONT_STACKS: Record<ReaderFontFamily, string> = {
  serif: "Georgia, 'Times New Roman', serif",
  sans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

const EPUB_THEME_STYLES: Record<
  ReaderTheme,
  { background: string; color: string; link: string }
> = {
  light: { background: "#ffffff", color: "#0f172a", link: "#0284c7" },
  sepia: { background: "#f8f1e3", color: "#3d3122", link: "#8b5a2b" },
  dark: { background: "#0f172a", color: "#e2e8f0", link: "#38bdf8" },
};

function flattenToc(items: NavItem[], depth = 0): TocEntry[] {
  const result: TocEntry[] = [];
  for (const item of items) {
    result.push({
      id: item.id || item.href,
      label: `${depth > 0 ? "— ".repeat(depth) : ""}${item.label.trim()}`,
      href: item.href,
    });
    if (item.subitems && item.subitems.length > 0) {
      result.push(...flattenToc(item.subitems, depth + 1));
    }
  }
  return result;
}

export function EpubReader({
  book,
  preferences,
  onPreferencesChange,
  initialCfi,
  bookmarks,
  isSignedIn,
  onProgressChange,
  onBookmarksChange,
}: EpubReaderProps) {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const epubBookRef = useRef<EpubBook | null>(null);
  const preferencesRef = useRef<ReaderPreferences>(preferences);
  const onProgressChangeRef = useRef(onProgressChange);

  useEffect(() => {
    preferencesRef.current = preferences;
  }, [preferences]);

  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);

  const [toc, setToc] = useState<TocEntry[]>([]);
  const [currentCfi, setCurrentCfi] = useState<string>(initialCfi ?? "");
  const [percentage, setPercentage] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyRenditionStyles = useCallback(
    (rendition: Rendition, prefs: ReaderPreferences) => {
      const palette = EPUB_THEME_STYLES[prefs.theme];
      rendition.themes.register("active", {
        body: {
          background: `${palette.background} !important`,
          color: `${palette.color} !important`,
          "font-family": `${FONT_STACKS[prefs.fontFamily]} !important`,
          "font-size": `${prefs.fontSize}px !important`,
          "line-height": "1.7 !important",
          padding: "24px 32px !important",
        },
        a: {
          color: `${palette.link} !important`,
        },
      });
      rendition.themes.select("active");
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    let instance: EpubBook | null = null;
    const containerEl = viewerRef.current;

    async function initEpub() {
      if (!containerEl) return;
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(book.filePath);
        if (!res.ok) throw new Error("Failed to fetch EPUB file.");
        const buffer = await res.arrayBuffer();
        if (cancelled || !viewerRef.current) return;

        // Clear any leftover DOM nodes from prior renders (React Strict Mode)
        containerEl.innerHTML = "";

        const epubModule = await import("epubjs");
        const ePub = epubModule.default;
        if (cancelled || !viewerRef.current) return;

        instance = ePub(buffer);
        epubBookRef.current = instance;

        await instance.ready;
        if (cancelled || !viewerRef.current) {
          instance.destroy();
          instance = null;
          return;
        }

        const rendition = instance.renderTo(containerEl, {
          width: "100%",
          height: "100%",
          spread: "none",
        });
        renditionRef.current = rendition;

        applyRenditionStyles(rendition, preferencesRef.current);

        const nav = await instance.loaded.navigation;
        if (!cancelled && nav?.toc) {
          setToc(flattenToc(nav.toc));
        }

        const spineItems =
          (instance.spine as unknown as { spineItems?: unknown[] })
            ?.spineItems ?? [];
        const spineCount = Math.max(1, spineItems.length);

        rendition.on(
          "relocated",
          (location: {
            start?: {
              cfi?: string;
              index?: number;
              displayed?: { page?: number; total?: number };
            };
          }) => {
            if (cancelled) return;
            const cfi = location?.start?.cfi ?? "";
            setCurrentCfi(cfi);

            const idx = location?.start?.index ?? 0;
            const page = location?.start?.displayed?.page ?? 1;
            const total = Math.max(1, location?.start?.displayed?.total ?? 1);
            const pct = Math.min(
              100,
              Math.max(0, Math.round(((idx + page / total) / spineCount) * 100))
            );
            setPercentage(pct);
            if (cfi) {
              onProgressChangeRef.current({ percentage: pct, cfi });
            }
          }
        );

        try {
          await rendition.display(initialCfi || undefined);
        } catch {
          if (!cancelled) {
            await rendition.display();
          }
        }
      } catch (err) {
        console.error("EPUB error:", err);
        if (!cancelled) setError("Could not load EPUB book.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    initEpub();

    return () => {
      cancelled = true;
      renditionRef.current = null;
      epubBookRef.current = null;
      try {
        instance?.destroy();
      } catch {
        // Ignore teardown errors from epubjs during rapid unmount
      }
      if (containerEl) {
        containerEl.innerHTML = "";
      }
    };
  }, [book.filePath, initialCfi, applyRenditionStyles]);

  useEffect(() => {
    if (renditionRef.current) {
      applyRenditionStyles(renditionRef.current, preferences);
    }
  }, [preferences, applyRenditionStyles]);

  const goPrev = useCallback(() => {
    renditionRef.current?.prev();
  }, []);

  const goNext = useCallback(() => {
    renditionRef.current?.next();
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext]);

  function handleAddBookmark() {
    if (!currentCfi) return;
    if (bookmarks.some((b) => b.cfi === currentCfi)) return;
    const next: BookmarkItem = {
      id: `bm-${Date.now()}`,
      label: `Location (${percentage}%)`,
      cfi: currentCfi,
      createdAt: Date.now(),
    };
    onBookmarksChange([next, ...bookmarks]);
  }

  function handleRemoveBookmark(id: string) {
    onBookmarksChange(bookmarks.filter((b) => b.id !== id));
  }

  const toolbarExtra = (
    <div className="hidden items-center gap-1.5 md:flex">
      <div className="inline-flex items-center rounded-lg border border-current/20 p-0.5 text-xs">
        {(["serif", "sans", "mono"] as ReaderFontFamily[]).map((font) => (
          <button
            key={font}
            type="button"
            onClick={() =>
              onPreferencesChange({ ...preferences, fontFamily: font })
            }
            className={`rounded-md px-2 py-1 capitalize ${
              preferences.fontFamily === font
                ? "bg-slate-900 text-white"
                : "opacity-75 hover:opacity-100"
            }`}
          >
            {font}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          onPreferencesChange({
            ...preferences,
            fontSize: Math.max(14, preferences.fontSize - 2),
          })
        }
        title="Decrease font size"
        className="rounded-lg border border-current/20 p-1.5 hover:opacity-80"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[34px] text-center text-xs font-medium">
        {preferences.fontSize}px
      </span>
      <button
        type="button"
        onClick={() =>
          onPreferencesChange({
            ...preferences,
            fontSize: Math.min(26, preferences.fontSize + 2),
          })
        }
        title="Increase font size"
        className="rounded-lg border border-current/20 p-1.5 hover:opacity-80"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <ReaderShell
      book={book}
      theme={preferences.theme}
      onThemeChange={(theme) =>
        onPreferencesChange({ ...preferences, theme })
      }
      percentage={percentage}
      statusLabel={`EPUB • ${preferences.fontFamily} • ${preferences.fontSize}px`}
      toc={toc}
      onSelectToc={(entry) => {
        if (entry.href) renditionRef.current?.display(entry.href);
      }}
      bookmarks={bookmarks}
      onAddBookmark={handleAddBookmark}
      onSelectBookmark={(bm) => {
        if (bm.cfi) renditionRef.current?.display(bm.cfi);
      }}
      onRemoveBookmark={handleRemoveBookmark}
      isSignedIn={isSignedIn}
      toolbarExtra={toolbarExtra}
    >
      <div className="relative flex h-full items-center justify-center px-2 py-4 sm:px-10">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center text-sm opacity-75">
            Opening EPUB volume...
          </div>
        )}

        {error ? (
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous page"
              className="hidden h-12 w-10 shrink-0 items-center justify-center rounded-xl border border-current/15 opacity-70 transition hover:opacity-100 sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              ref={viewerRef}
              className="mx-auto h-full w-full max-w-4xl overflow-hidden rounded-xl border border-current/10 shadow-sm"
              style={{
                background: EPUB_THEME_STYLES[preferences.theme].background,
              }}
            />

            <button
              type="button"
              onClick={goNext}
              aria-label="Next page"
              className="hidden h-12 w-10 shrink-0 items-center justify-center rounded-xl border border-current/15 opacity-70 transition hover:opacity-100 sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Mobile bottom page turners */}
            <div className="fixed bottom-12 right-4 z-20 flex gap-2 sm:hidden">
              <button
                type="button"
                onClick={goPrev}
                className="rounded-full bg-slate-900/80 p-2.5 text-white shadow"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="rounded-full bg-slate-900/80 p-2.5 text-white shadow"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </ReaderShell>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { BookCatalogItem, BookmarkItem, ReaderTheme } from "@/lib/types";
import { ReaderShell, type TocEntry } from "./ReaderShell";

interface PdfReaderProps {
  book: BookCatalogItem;
  theme: ReaderTheme;
  onThemeChange: (theme: ReaderTheme) => void;
  initialPage?: number;
  bookmarks: BookmarkItem[];
  isSignedIn: boolean;
  onProgressChange: (data: {
    percentage: number;
    page: number;
    totalPages: number;
  }) => void;
  onBookmarksChange: (bookmarks: BookmarkItem[]) => void;
}

export function PdfReader({
  book,
  theme,
  onThemeChange,
  initialPage = 1,
  bookmarks,
  isSignedIn,
  onProgressChange,
  onBookmarksChange,
}: PdfReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const onProgressChangeRef = useRef(onProgressChange);

  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageInput, setPageInput] = useState(String(initialPage));
  const [scale, setScale] = useState(1.2);
  const [toc, setToc] = useState<TocEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: { destroy: () => Promise<void>; promise: Promise<PDFDocumentProxy> } | null = null;
    let loadedDoc: PDFDocumentProxy | null = null;

    async function loadPdf() {
      setLoading(true);
      setError(null);
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        loadingTask = pdfjs.getDocument({ url: book.filePath });
        const doc = await loadingTask.promise;
        if (cancelled) {
          await doc.cleanup();
          await loadingTask.destroy();
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setTotalPages(doc.numPages);

        const safeStart = Math.min(Math.max(1, initialPage), doc.numPages);
        setCurrentPage(safeStart);
        setPageInput(String(safeStart));

        // Build TOC from outline if available, otherwise page list
        const outline = await doc.getOutline().catch(() => null);
        if (outline && outline.length > 0) {
          const entries: TocEntry[] = [];
          for (let i = 0; i < outline.length; i++) {
            const item = outline[i];
            let pageNum = 1;
            try {
              if (typeof item.dest === "string") {
                const dest = await doc.getDestination(item.dest);
                if (dest && dest[0]) {
                  pageNum = (await doc.getPageIndex(dest[0])) + 1;
                }
              } else if (Array.isArray(item.dest) && item.dest[0]) {
                pageNum = (await doc.getPageIndex(item.dest[0])) + 1;
              }
            } catch {
              pageNum = 1;
            }
            entries.push({
              id: `outline-${i}`,
              label: item.title || `Section ${i + 1}`,
              page: pageNum,
            });
          }
          setToc(entries);
        } else {
          setToc(
            Array.from({ length: doc.numPages }, (_, idx) => ({
              id: `page-${idx + 1}`,
              label: `Page ${idx + 1}`,
              page: idx + 1,
            }))
          );
        }
      } catch (err) {
        console.error("PDF load error:", err);
        if (!cancelled) setError("Could not load PDF document.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      loadedDoc?.cleanup().catch(() => {});
      loadingTask?.destroy().catch(() => {});
    };
  }, [book.filePath, initialPage]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    async function renderCurrentPage() {
      if (!pdfDoc || !canvasRef.current) return;
      renderTaskRef.current?.cancel();

      try {
        const page = await pdfDoc.getPage(currentPage);
        if (cancelled || !canvasRef.current) return;

        const dpr = window.devicePixelRatio || 1;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        const task = page.render({ canvas, viewport });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err) {
        if (
          err &&
          typeof err === "object" &&
          "name" in err &&
          err.name === "RenderingCancelledException"
        ) {
          return;
        }
        console.error("PDF render error:", err);
      }
    }

    renderCurrentPage();

    const pct = totalPages > 0 ? (currentPage / totalPages) * 100 : 0;
    onProgressChangeRef.current({
      percentage: pct,
      page: currentPage,
      totalPages,
    });

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
    };
  }, [pdfDoc, currentPage, scale, totalPages, loading]);

  const goToPage = useCallback(
    (target: number) => {
      if (totalPages <= 0) return;
      const clamped = Math.min(Math.max(1, target), totalPages);
      setCurrentPage(clamped);
      setPageInput(String(clamped));
    },
    [totalPages]
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") goToPage(currentPage - 1);
      if (e.key === "ArrowRight") goToPage(currentPage + 1);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage, goToPage]);

  function handleAddBookmark() {
    const existing = bookmarks.some((b) => b.page === currentPage);
    if (existing) return;
    const next: BookmarkItem = {
      id: `bm-${Date.now()}`,
      label: `Page ${currentPage}`,
      page: currentPage,
      createdAt: Date.now(),
    };
    onBookmarksChange([next, ...bookmarks]);
  }

  function handleRemoveBookmark(id: string) {
    onBookmarksChange(bookmarks.filter((b) => b.id !== id));
  }

  const percentage = totalPages > 0 ? (currentPage / totalPages) * 100 : 0;

  const toolbarExtra = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setScale((s) => Math.max(0.6, Number((s - 0.15).toFixed(2))))}
        title="Zoom out"
        className="rounded-lg border border-current/20 p-1.5 hover:opacity-80"
      >
        <ZoomOut className="h-3.5 w-3.5" />
      </button>
      <span className="hidden min-w-[44px] text-center text-xs font-medium sm:inline">
        {Math.round(scale * 100)}%
      </span>
      <button
        type="button"
        onClick={() => setScale((s) => Math.min(2.4, Number((s + 0.15).toFixed(2))))}
        title="Zoom in"
        className="rounded-lg border border-current/20 p-1.5 hover:opacity-80"
      >
        <ZoomIn className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <ReaderShell
      book={book}
      theme={theme}
      onThemeChange={onThemeChange}
      percentage={percentage}
      statusLabel={
        totalPages > 0 ? `Page ${currentPage} of ${totalPages}` : "Loading PDF..."
      }
      toc={toc}
      onSelectToc={(entry) => {
        if (entry.page) goToPage(entry.page);
      }}
      bookmarks={bookmarks}
      onAddBookmark={handleAddBookmark}
      onSelectBookmark={(bm) => {
        if (bm.page) goToPage(bm.page);
      }}
      onRemoveBookmark={handleRemoveBookmark}
      isSignedIn={isSignedIn}
      toolbarExtra={toolbarExtra}
    >
      <div className="flex h-full flex-col">
        {/* Page Navigation Sub-bar */}
        <div className="flex items-center justify-center gap-3 border-b border-black/10 px-4 py-2 text-xs">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-current/20 px-2.5 py-1 font-medium disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(pageInput);
              if (!Number.isNaN(parsed)) goToPage(parsed);
            }}
            className="flex items-center gap-1.5"
          >
            <span>Page</span>
            <input
              type="number"
              min={1}
              max={Math.max(1, totalPages)}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              className="w-14 rounded-md border border-current/25 bg-transparent px-2 py-0.5 text-center font-medium focus:outline-none"
            />
            <span>of {totalPages || "—"}</span>
          </form>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => goToPage(currentPage + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-current/20 px-2.5 py-1 font-medium disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Canvas Viewport */}
        <div className="flex-1 overflow-auto p-4 sm:p-8">
          {loading ? (
            <div className="flex h-full items-center justify-center text-sm opacity-70">
              Rendering PDF document...
            </div>
          ) : error ? (
            <div className="mx-auto max-w-md rounded-xl border border-rose-300 bg-rose-50 p-4 text-center text-sm text-rose-700">
              {error}
            </div>
          ) : (
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                className={`rounded-lg shadow-lg transition ${
                  theme === "dark"
                    ? "brightness-90 invert"
                    : theme === "sepia"
                    ? "sepia-[.25]"
                    : ""
                }`}
              />
            </div>
          )}
        </div>
      </div>
    </ReaderShell>
  );
}

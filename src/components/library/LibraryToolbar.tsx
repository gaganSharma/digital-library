"use client";

import { Search } from "lucide-react";
import type { BookFormat, BookScope } from "@/lib/types";

interface LibraryToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  formatFilter: "all" | BookFormat;
  onFormatChange: (val: "all" | BookFormat) => void;
  scopeFilter: "all" | BookScope;
  onScopeChange: (val: "all" | BookScope) => void;
}

export function LibraryToolbar({
  search,
  onSearchChange,
  formatFilter,
  onFormatChange,
  scopeFilter,
  onScopeChange,
}: LibraryToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search books by title, author, or tag..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-medium">
          {(["all", "pdf", "epub"] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => onFormatChange(fmt)}
              className={`rounded-lg px-3 py-1.5 uppercase transition ${
                formatFilter === fmt
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {fmt === "all" ? "All Formats" : fmt}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-medium">
          {(["all", "public", "local"] as const).map((scope) => (
            <button
              key={scope}
              type="button"
              onClick={() => onScopeChange(scope)}
              className={`rounded-lg px-3 py-1.5 capitalize transition ${
                scopeFilter === scope
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {scope === "all" ? "All Scopes" : scope}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

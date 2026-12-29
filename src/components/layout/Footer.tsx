import Link from "next/link";
import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <BookOpen className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Folio Library</p>
            <p className="text-xs text-slate-500">
              Focused PDF &amp; EPUB web reader with tiered access.
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
          <Link href="/" className="hover:text-slate-900">
            Introduction
          </Link>
          <Link href="/library" className="hover:text-slate-900">
            Library
          </Link>
          <Link href="/about" className="hover:text-slate-900">
            About
          </Link>
          <Link href="/terms" className="hover:text-slate-900">
            Terms &amp; Conditions
          </Link>
          <Link href="/support" className="hover:text-slate-900">
            Customer Support
          </Link>
        </nav>
      </div>
    </footer>
  );
}

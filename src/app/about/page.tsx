import Link from "next/link";
import { BookOpen, Code2, Lock, Shield } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          <BookOpen className="h-3.5 w-3.5" />
          About Folio Library
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          Designed for calm, accessible digital reading
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Folio Library is a Next.js web application built to make reading PDF
          and EPUB documents effortless directly inside the browser—without heavy
          installations, clutter, or file-upload complexity.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <Code2 className="h-5 w-5 text-slate-800" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Native Browser Rendering
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              PDFs are rendered with Mozilla PDF.js for sharp zoom, page
              navigation, and text selection. EPUBs run on EPUB.js with chapter
              TOCs, customizable font families, sizing, and Light/Sepia/Dark
              reading modes.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <Shield className="h-5 w-5 text-slate-800" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Firebase Auth &amp; Tiered RBAC
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Access is structured around four tiers: <code>no-user</code>{" "}
              (Public books only), <code>user</code>, <code>admin</code>, and{" "}
              <code>super_admin</code>. Signed-in accounts unlock Local
              collection books and Firestore-backed progress and bookmarks.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Curated Catalog &amp; Data Isolation
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                This release intentionally omits file uploads so the library
                remains predictable and lightweight. Each signed-in user&apos;s
                profile, preferences, and reading state are scoped strictly to
                their authenticated Firebase UID.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link
            href="/library"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Open Library
          </Link>
          <Link
            href="/terms"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Read Terms &amp; Conditions
          </Link>
          <Link
            href="/support"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Customer Support
          </Link>
        </div>
      </div>
    </div>
  );
}

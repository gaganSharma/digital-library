import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  FileText,
  Layers,
  Lock,
  Palette,
  ShieldCheck,
} from "lucide-react";
import { BOOKS_CATALOG } from "@/lib/books-catalog";
import { ROLE_META } from "@/lib/rbac";

const HIGHLIGHTS = [
  {
    icon: FileText,
    title: "Dual-Format Reading",
    description:
      "Read fixed-layout PDF documents with crisp zoom controls and reflowable EPUB books with adjustable typography.",
  },
  {
    icon: Palette,
    title: "Light, Sepia & Dark Themes",
    description:
      "Switch reader themes, font families, and text scale smoothly to match daytime study or late-night reading.",
  },
  {
    icon: Bookmark,
    title: "Bookmarks & Progress Sync",
    description:
      "Signed-in accounts save last-read pages, EPUB locations (CFI), and personal bookmarks directly to Firestore.",
  },
  {
    icon: ShieldCheck,
    title: "4-Tier Firebase RBAC",
    description:
      "Clean separation between Public guests and signed-in User, Admin, and Super Admin tiers backed by custom claims.",
  },
];

const TIER_ORDER = ["no-user", "user", "admin", "super_admin"] as const;

export default function IntroPage() {
  const publicCount = BOOKS_CATALOG.filter((b) => b.scope === "public").length;
  const localCount = BOOKS_CATALOG.filter((b) => b.scope === "local").length;

  return (
    <div>
      {/* Hero / Application Introduction */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
              <Layers className="h-3.5 w-3.5 text-slate-600" />
              Next.js Digital Reading Platform • PDF &amp; EPUB
            </div>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              A quiet, structured digital library for PDFs and EPUB books.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Folio Library pairs a distraction-free browser reader with
              Firebase Authentication and role-based collection access. Browse
              open-access Public volumes right away, or sign in to unlock the
              Local collection, profile preferences, and synced reading state.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/library"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Explore Library
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Sign In for Local Books
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Learn More
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-slate-700" />
                  <span className="text-sm font-semibold text-slate-900">
                    Curated Catalog Snapshot
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  No upload required
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">
                      Public Collection
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                      {publicCount} Open Titles
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Available immediately to guests (`no-user`) and all signed-in
                    accounts.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                      <Lock className="h-3.5 w-3.5 text-amber-600" />
                      Local Collection
                    </span>
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
                      {localCount} Member Titles
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Unlocked for authenticated `user`, `admin`, and `super_admin`
                    sessions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">
            Built for comfortable reading
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Every view stays focused on legibility, predictable navigation, and
            clean access boundaries.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Tier RBAC Overview */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Access &amp; Role Separation
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Public guests read open volumes only; signed-in roles unlock Local
                collections and user data sync.
              </p>
            </div>
            <Link
              href="/support"
              className="text-sm font-medium text-slate-700 underline hover:text-slate-900"
            >
              Questions about roles? Visit Support
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {TIER_ORDER.map((key) => {
              const info = ROLE_META[key];
              return (
                <div
                  key={info.tier}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${info.badgeClass}`}
                    >
                      {info.shortLabel}
                    </span>
                    <h3 className="mt-3 text-sm font-semibold text-slate-900">
                      {info.intendedScope}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {info.currentNote}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

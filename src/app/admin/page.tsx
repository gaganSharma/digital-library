"use client";

import Link from "next/link";
import { Shield, Terminal } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ROLE_META } from "@/lib/rbac";

const ALL_TIERS = ["no-user", "user", "admin", "super_admin"] as const;

export default function AdminRoleOverviewPage() {
  const { user, tier } = useAuth();
  const currentMeta = ROLE_META[tier];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              RBAC Architecture Preview
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Roles &amp; Developer Tier Overview
            </h1>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${currentMeta.badgeClass}`}
          >
            <Shield className="h-3.5 w-3.5" />
            Current: {currentMeta.label}
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
          <strong>Name-only / Fictional RBAC parity active:</strong>{" "}
          <code>user</code>, <code>admin</code>, and <code>super_admin</code>{" "}
          currently share identical effective permissions (Public + Local books
          and personal profile/progress). Only <code>no-user</code> guests are
          restricted to Public books.
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {ALL_TIERS.map((key) => {
            const info = ROLE_META[key];
            const isCurrent = tier === key;
            return (
              <div
                key={key}
                className={`rounded-xl border p-4 ${
                  isCurrent
                    ? "border-slate-900 bg-slate-50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${info.badgeClass}`}
                  >
                    {info.shortLabel}
                  </span>
                  {isCurrent && (
                    <span className="text-[11px] font-semibold text-slate-700">
                      Active Session
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-sm font-semibold text-slate-900">
                  {info.intendedScope}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {info.currentNote}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs text-slate-100">
          <div className="mb-2 flex items-center gap-2 font-semibold text-slate-200">
            <Terminal className="h-4 w-4" />
            Developer CLI: Assign Firebase Custom Claim Role
          </div>
          <code className="block font-mono text-emerald-300">
            npx tsx scripts/seed-role.ts user@example.com super_admin
          </code>
          <p className="mt-2 text-slate-400">
            Accepts <code>user</code>, <code>admin</code>, or{" "}
            <code>super_admin</code>. Requires Firebase Admin credentials in{" "}
            <code>.env.local</code>.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/library"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Back to Library
          </Link>
          {user ? (
            <Link
              href="/profile"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              View Profile
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

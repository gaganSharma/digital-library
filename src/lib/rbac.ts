import type { AccessTier, AuthRole, BookScope } from "./types";

export const VALID_ROLES: readonly AuthRole[] = ["user", "admin", "super_admin"];

export interface RoleMetadata {
  tier: AccessTier;
  label: string;
  shortLabel: string;
  intendedScope: string;
  currentNote: string;
  badgeClass: string;
}

export const ROLE_META: Record<AccessTier, RoleMetadata> = {
  "no-user": {
    tier: "no-user",
    label: "Guest (No User)",
    shortLabel: "Guest",
    intendedScope: "Public books only",
    currentNote: "Unauthenticated visitors can browse and read public-collection PDFs and EPUBs only.",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
  user: {
    tier: "user",
    label: "User",
    shortLabel: "User",
    intendedScope: "Public + Local books",
    currentNote: "Signed-in reader with access to both Public and Local collections plus saved progress.",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  },
  admin: {
    tier: "admin",
    label: "Admin",
    shortLabel: "Admin",
    intendedScope: "Public + Local + Managing rights",
    currentNote:
      "Fictional / name-only role for now: carries the same effective permissions as User until management tools are enabled.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  super_admin: {
    tier: "super_admin",
    label: "Super Admin (Developer)",
    shortLabel: "Super Admin",
    intendedScope: "All permissions (Developer account)",
    currentNote:
      "Developer-tier claim in name-only mode: shares User/Admin library & reader behavior for now.",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
  },
};

export function normalizeRole(value: unknown): AuthRole {
  if (value === "admin" || value === "super_admin" || value === "user") {
    return value;
  }
  return "user";
}

export function getAccessTier(role: AuthRole | null | undefined): AccessTier {
  return role ?? "no-user";
}

export function hasLocalAccess(tier: AccessTier): boolean {
  // Note: user, admin, and super_admin intentionally share identical access for now.
  return tier !== "no-user";
}

export function canAccessBook(scope: BookScope, tier: AccessTier): boolean {
  if (scope === "public") return true;
  return hasLocalAccess(tier);
}

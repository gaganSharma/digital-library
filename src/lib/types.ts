export type AuthRole = "user" | "admin" | "super_admin";
export type AccessTier = "no-user" | AuthRole;

export type BookFormat = "pdf" | "epub";
export type BookScope = "public" | "local";

export type ReaderTheme = "light" | "sepia" | "dark";
export type ReaderFontFamily = "serif" | "sans" | "mono";

export interface ReaderPreferences {
  theme: ReaderTheme;
  fontSize: number;
  fontFamily: ReaderFontFamily;
}

export interface BookCatalogItem {
  id: string;
  title: string;
  author: string;
  format: BookFormat;
  scope: BookScope;
  filePath: string;
  description: string;
  pagesOrChaptersLabel: string;
  accentColor: string;
  tags: string[];
}

export interface BookmarkItem {
  id: string;
  label: string;
  page?: number;
  cfi?: string;
  createdAt: number;
}

export interface ReadingState {
  bookId: string;
  lastOpenedAt: number;
  percentage: number;
  page?: number;
  totalPages?: number;
  cfi?: string;
  bookmarks: BookmarkItem[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: AuthRole;
  preferences: ReaderPreferences;
  createdAt: number;
  updatedAt: number;
}

export type SupportCategory =
  | "account"
  | "reader"
  | "access"
  | "role-info"
  | "other";

export interface SupportTicketInput {
  name: string;
  email: string;
  category: SupportCategory;
  subject: string;
  message: string;
}

import type { BookCatalogItem } from "./types";

export const BOOKS_CATALOG: BookCatalogItem[] = [
  {
    id: "handbook-of-digital-reading",
    title: "Handbook of Digital Reading",
    author: "Elena Vance",
    format: "pdf",
    scope: "public",
    filePath: "/books/public/handbook-of-digital-reading.pdf",
    description:
      "An open guide to distraction-free reading, fixed-layout PDF navigation, and digital bookmarking workflows.",
    pagesOrChaptersLabel: "3 pages",
    accentColor: "from-sky-600 to-indigo-700",
    tags: ["Guide", "Typography", "Open Access"],
  },
  {
    id: "art-of-calm-interfaces",
    title: "The Art of Calm Interfaces",
    author: "Clara Sterling",
    format: "epub",
    scope: "public",
    filePath: "/books/public/art-of-calm-interfaces.epub",
    description:
      "Essays on quiet software design, line-length rhythm, and comfortable long-form reading across Light, Sepia, and Dark modes.",
    pagesOrChaptersLabel: "3 chapters",
    accentColor: "from-emerald-600 to-teal-700",
    tags: ["Design", "Essays", "Open Access"],
  },
  {
    id: "field-notes-architecture",
    title: "Field Notes on Access & Architecture",
    author: "Marcus Thorne",
    format: "pdf",
    scope: "local",
    filePath: "/books/local/field-notes-architecture.pdf",
    description:
      "Local collection volume covering tiered access models, custom token claims, and user-scoped reading state.",
    pagesOrChaptersLabel: "3 pages",
    accentColor: "from-amber-600 to-orange-700",
    tags: ["Architecture", "Security", "Local Collection"],
  },
  {
    id: "stories-from-the-archive",
    title: "Stories from the Local Archive",
    author: "Julian Mercer",
    format: "epub",
    scope: "local",
    filePath: "/books/local/stories-from-the-archive.epub",
    description:
      "An authenticated-tier short anthology exploring archives, ledgers, and the quiet rooms beyond the public atrium.",
    pagesOrChaptersLabel: "3 chapters",
    accentColor: "from-violet-600 to-purple-700",
    tags: ["Fiction", "Anthology", "Local Collection"],
  },
];

export function getBookById(id: string): BookCatalogItem | undefined {
  return BOOKS_CATALOG.find((book) => book.id === id);
}

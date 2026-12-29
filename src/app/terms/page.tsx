import Link from "next/link";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing or using Folio Library (including browsing Public books as a guest or signing in with a user, admin, or super_admin account), you agree to abide by these Terms & Conditions. If you do not agree, please discontinue use of the platform.",
  },
  {
    title: "2. Access Tiers & Accounts",
    body: "Unauthenticated visitors (no-user) may browse and read Public collection titles only. Signed-in accounts receive access to both Public and Local collection books, user profile customization, and persisted reading state. Role labels (user, admin, super_admin) are assigned via Firebase Custom Claims; currently user, admin, and super_admin operate with equivalent reading permissions while governance features remain in preview.",
  },
  {
    title: "3. Library Content & Permitted Use",
    body: "All PDF and EPUB books available on Folio Library are provided for personal, non-commercial reading and evaluation. Because the platform does not provide a user file-upload feature, catalog items are curated centrally. You may not redistribute, scrape, or bypass access controls protecting Local collection items.",
  },
  {
    title: "4. User Data & Privacy",
    body: "When you sign in via Firebase Authentication, we store your account identifier, email address, display name, reader preferences, and per-book reading progress/bookmarks in Cloud Firestore. We do not sell user data. You may update your display name and reading preferences anytime on your Profile page.",
  },
  {
    title: "5. Service Availability & Changes",
    body: "Folio Library is provided on an 'as-is' basis. Features, catalog titles, and RBAC permission boundaries may evolve over time. Material updates to these terms will be reflected on this page with an updated revision date.",
  },
  {
    title: "6. Support & Inquiries",
    body: "For questions regarding account access, reading issues, or these Terms & Conditions, please reach out via our Customer Support page.",
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Legal &amp; Governance
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: December 29, 2026
        </p>

        <div className="mt-8 space-y-6">
          {SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="border-b border-slate-100 pb-6 last:border-b-0 last:pb-0"
            >
              <h2 className="text-base font-semibold text-slate-900">
                {sec.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link
            href="/support"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Contact Support
          </Link>
          <Link
            href="/about"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            About Folio Library
          </Link>
        </div>
      </div>
    </div>
  );
}

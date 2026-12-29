"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, HelpCircle, LifeBuoy, Send } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import type { SupportCategory } from "@/lib/types";

const FAQS = [
  {
    q: "What is the difference between Public and Local books?",
    a: "Public books can be opened and read immediately by anyone, including guests without an account (`no-user`). Local books require signing in and are available to User, Admin, and Super Admin accounts.",
  },
  {
    q: "Why is there no upload button in the Library?",
    a: "Folio Library intentionally uses a curated catalog without user uploads. All PDF and EPUB titles are served cleanly from the library collection.",
  },
  {
    q: "Is there any difference between User, Admin, and Super Admin right now?",
    a: "For now, those roles exist in name and Firebase Custom Claims only—User, Admin, and Super Admin share the exact same Public + Local reading access.",
  },
  {
    q: "How are my reading progress and bookmarks saved?",
    a: "When signed in, your last-opened page (for PDFs), CFI position (for EPUBs), and bookmarks are stored per user in Cloud Firestore. Reader theme and typography preferences also sync with your Profile.",
  },
];

export default function SupportPage() {
  const { user, profile } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<SupportCategory>("reader");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.displayName && !name) setName(profile.displayName);
    if ((profile?.email || user?.email) && !email) {
      setEmail(profile?.email || user?.email || "");
    }
  }, [profile, user, name, email]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmittedId(null);
    setBusy(true);

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, category, subject, message }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        ticketId?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit your request.");
      } else {
        setSubmittedId(data.ticketId || "SUBMITTED");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error while submitting support request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          <LifeBuoy className="h-3.5 w-3.5" />
          Customer Support
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          How can we help?
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Browse common questions below or send a support ticket to our team.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* FAQ Accordion */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <HelpCircle className="h-4 w-4 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-slate-900"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Support Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <h2 className="border-b border-slate-100 pb-4 text-base font-semibold text-slate-900">
              Submit a Support Request
            </h2>

            {submittedId && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Support request received</p>
                  <p className="text-xs">
                    Reference ID: <code className="font-mono">{submittedId}</code>
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Reader"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Topic
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as SupportCategory)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                >
                  <option value="reader">PDF / EPUB Reader Issue</option>
                  <option value="access">Public vs Local Access</option>
                  <option value="account">Account &amp; Sign-In</option>
                  <option value="role-info">RBAC Role Information</option>
                  <option value="other">Other Inquiry</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Message
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe what happened or how we can help..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {busy ? "Sending..." : "Send Request"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import type { SupportCategory, SupportTicketInput } from "@/lib/types";

const VALID_CATEGORIES: SupportCategory[] = [
  "account",
  "reader",
  "access",
  "role-info",
  "other",
];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<SupportTicketInput>;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const subject = body.subject?.trim() ?? "";
    const message = body.message?.trim() ?? "";
    const category = VALID_CATEGORIES.includes(body.category as SupportCategory)
      ? (body.category as SupportCategory)
      : "other";

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Please fill in name, email, subject, and message." },
        { status: 400 }
      );
    }

    let uid: string | null = null;
    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();

    if (adminAuth) {
      const cookieStore = await cookies();
      const session = cookieStore.get("__session")?.value;
      if (session) {
        try {
          const decoded = await adminAuth.verifySessionCookie(session);
          uid = decoded.uid;
        } catch {
          uid = null;
        }
      }
    }

    if (adminDb) {
      const docRef = await adminDb.collection("supportTickets").add({
        uid,
        name,
        email,
        category,
        subject,
        message,
        status: "open",
        createdAt: Date.now(),
      });
      return NextResponse.json({
        ok: true,
        ticketId: docRef.id,
        persisted: true,
      });
    }

    // Graceful confirmation when Firebase Admin credentials are not yet set locally
    return NextResponse.json({
      ok: true,
      ticketId: `LOCAL-${Date.now().toString(36).toUpperCase()}`,
      persisted: false,
    });
  } catch (err) {
    console.error("Support ticket error:", err);
    return NextResponse.json(
      { error: "Unable to submit support request." },
      { status: 500 }
    );
  }
}

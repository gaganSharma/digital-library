import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import { normalizeRole } from "@/lib/rbac";

const SESSION_COOKIE_NAME = "__session";
const FIVE_DAYS_MS = 1000 * 60 * 60 * 24 * 5;

export async function GET() {
  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return NextResponse.json({ tier: "no-user", configured: false });
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) {
    return NextResponse.json({ tier: "no-user", configured: true });
  }

  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const role = normalizeRole(decoded.role);
    return NextResponse.json({
      configured: true,
      tier: role,
      role,
      uid: decoded.uid,
      email: decoded.email ?? null,
    });
  } catch {
    return NextResponse.json({ tier: "no-user", configured: true });
  }
}

export async function POST(request: Request) {
  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { idToken?: string };
    if (!body.idToken) {
      return NextResponse.json({ error: "Missing idToken." }, { status: 400 });
    }

    const decoded = await adminAuth.verifyIdToken(body.idToken);
    const sessionCookie = await adminAuth.createSessionCookie(body.idToken, {
      expiresIn: FIVE_DAYS_MS,
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: FIVE_DAYS_MS / 1000,
    });

    return NextResponse.json({
      ok: true,
      uid: decoded.uid,
      role: normalizeRole(decoded.role),
    });
  } catch (err) {
    console.error("Failed to create Firebase session cookie:", err);
    return NextResponse.json(
      { error: "Invalid or expired ID token." },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  return NextResponse.json({ ok: true });
}

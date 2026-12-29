import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { DEFAULT_READER_PREFERENCES } from "@/lib/profile-service";
import { normalizeRole, VALID_ROLES } from "@/lib/rbac";
import type { AuthRole } from "@/lib/types";

export async function POST(request: Request) {
  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();

  if (!adminAuth || !adminDb) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured on the server." },
      { status: 503 }
    );
  }

  const authHeader = request.headers.get("authorization");
  const idToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;

  if (!idToken) {
    return NextResponse.json({ error: "Missing Bearer token." }, { status: 401 });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;
    const rawClaimRole = decoded.role;
    const hasValidClaim =
      typeof rawClaimRole === "string" &&
      (VALID_ROLES as readonly string[]).includes(rawClaimRole);

    const role: AuthRole = hasValidClaim ? normalizeRole(rawClaimRole) : "user";
    let claimUpdated = false;

    if (!hasValidClaim) {
      await adminAuth.setCustomUserClaims(uid, { role });
      claimUpdated = true;
    }

    const userRef = adminDb.collection("users").doc(uid);
    const existingSnap = await userRef.get();
    const now = Date.now();

    if (!existingSnap.exists) {
      await userRef.set({
        uid,
        email: decoded.email ?? "",
        displayName:
          decoded.name ??
          (decoded.email ? decoded.email.split("@")[0] : "Reader"),
        photoURL: decoded.picture ?? null,
        role,
        preferences: DEFAULT_READER_PREFERENCES,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      await userRef.set(
        {
          email: decoded.email ?? existingSnap.get("email") ?? "",
          role,
          updatedAt: now,
        },
        { merge: true }
      );
    }

    return NextResponse.json({ ok: true, uid, role, claimUpdated });
  } catch (err) {
    console.error("Bootstrap error:", err);
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
}

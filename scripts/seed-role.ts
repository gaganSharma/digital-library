/**
 * Assigns a fictional/name-only RBAC role ('user' | 'admin' | 'super_admin')
 * to an existing Firebase Auth user by email or UID.
 *
 * Usage:
 *   npx tsx scripts/seed-role.ts user@example.com super_admin
 */
import fs from "node:fs";
import path from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import type { AuthRole } from "../src/lib/types";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const VALID_ROLES: AuthRole[] = ["user", "admin", "super_admin"];

async function main() {
  const identifier = process.argv[2];
  const role = process.argv[3] as AuthRole | undefined;

  if (!identifier || !role || !VALID_ROLES.includes(role)) {
    console.error("Usage: npx tsx scripts/seed-role.ts <email-or-uid> <user|admin|super_admin>");
    process.exit(1);
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    console.error("Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY in .env.local");
    process.exit(1);
  }

  if (getApps().length === 0) {
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  }

  const auth = getAuth();
  const db = getFirestore();

  const user = identifier.includes("@")
    ? await auth.getUserByEmail(identifier)
    : await auth.getUser(identifier);

  await auth.setCustomUserClaims(user.uid, { role });
  await db.collection("users").doc(user.uid).set(
    {
      uid: user.uid,
      email: user.email ?? "",
      role,
      updatedAt: Date.now(),
    },
    { merge: true }
  );

  console.log(`Assigned role "${role}" to ${user.email ?? user.uid} (uid: ${user.uid}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

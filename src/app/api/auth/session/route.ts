import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/server/firebase-admin";

const sessionDurationMs = 1000 * 60 * 60 * 24 * 5;

export async function POST(request: Request) {
  try {
    const { idToken } = await request.json() as { idToken?: string };
    if (!idToken) return NextResponse.json({ error: "Missing ID token" }, { status: 400 });
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    const sessionCookie = await getAdminAuth().createSessionCookie(idToken, { expiresIn: sessionDurationMs });
    const response = NextResponse.json({ uid: decoded.uid });
    response.cookies.set("8gmart_session", sessionCookie, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: sessionDurationMs / 1000 });
    return response;
  } catch { return NextResponse.json({ error: "Invalid authentication token" }, { status: 401 }); }
}

export async function DELETE() { const response = NextResponse.json({ ok: true }); response.cookies.set("8gmart_session", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 }); return response; }

import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  "royalgrandin-secret-session-key-maredumilli-2026-secure";

export interface AdminSessionUser {
  email: string;
  role: string;
  exp: number;
}

export function signSessionToken(
  payload: { email: string; role?: string },
  expiresInDays = 7
): string {
  const exp = Math.floor(Date.now() / 1000) + expiresInDays * 24 * 60 * 60;
  const data: AdminSessionUser = {
    email: payload.email,
    role: payload.role || "admin",
    exp,
  };
  const encodedData = Buffer.from(JSON.stringify(data)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encodedData)
    .digest("base64url");
  return `${encodedData}.${signature}`;
}

export function verifySessionToken(token: string): AdminSessionUser | null {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [encodedData, signature] = parts;
    const expectedSignature = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(encodedData)
      .digest("base64url");

    const sigBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);
    if (sigBuffer.length !== expectedBuffer.length) return null;
    if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return null;

    const data: AdminSessionUser = JSON.parse(
      Buffer.from(encodedData, "base64url").toString("utf8")
    );

    const expSeconds = data.exp > 1e12 ? Math.floor(data.exp / 1000) : data.exp;
    if (!expSeconds || expSeconds < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

export async function getAdminSession(request?: Request): Promise<AdminSessionUser | null> {
  try {
    if (request) {
      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const bearerSession = verifySessionToken(authHeader.slice(7));
        if (bearerSession && bearerSession.role === "admin") return bearerSession;
      }
      const cookieHeader = request.headers.get("cookie") || "";
      const match = cookieHeader.match(/(?:^|;\s*)admin_session=([^;]+)/);
      if (match?.[1]) {
        const cookieSession = verifySessionToken(decodeURIComponent(match[1]));
        if (cookieSession && cookieSession.role === "admin") return cookieSession;
      }
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;
    if (!token) return null;
    const session = verifySessionToken(token);
    if (!session || session.role !== "admin") return null;
    return session;
  } catch {
    return null;
  }
}

export async function requireAdminApi(request?: Request): Promise<NextResponse | null> {
  const session = await getAdminSession(request);
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized. Administrator login is required." },
      { status: 401 }
    );
  }
  return null;
}

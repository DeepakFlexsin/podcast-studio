import { jwtVerify } from "jose";

/** Token verification without next/headers, so proxy.ts can import it. */
export const SESSION_COOKIE = "admin_session";

export async function verifyToken(token: string | undefined) {
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return payload.role === "admin" && payload.sub ? { email: payload.sub } : null;
  } catch {
    return null;
  }
}

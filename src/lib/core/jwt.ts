import { SignJWT } from "jose";

// Short-lived access token for the Express API. Only Next.js server
// code signs it, so the shared secret never reaches the browser.
const JWT_TTL = "15m";

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(user: {
  id: string;
  role?: string | null;
}) {
  return new SignJWT({ role: user.role ?? "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(JWT_TTL)
    .sign(getSecret());
}

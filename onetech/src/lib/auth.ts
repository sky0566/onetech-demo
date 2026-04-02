/**
 * [INPUT]:  Admin credentials, JWT tokens
 * [OUTPUT]: JWT tokens, decoded payloads, auth validation results
 * [POS]:    Core authentication module — used by API middleware and auth routes
 * [PROTOCOLS]:
 * 1. Admin and Shop tokens use separate issuers to prevent cross-use.
 * 2. Passwords are hashed with bcryptjs (cost factor 10).
 * 3. Tokens carry minimal claims: sub (id), account, role.
 */
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { hashSync, compareSync } from "bcryptjs";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "onetech-dev-secret"
);

const JWT_ISSUER = "onetech-admin";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export interface AdminTokenPayload extends JWTPayload {
  sub: string;
  account: string;
  iss: string;
}

export async function signAdminToken(adminId: number, account: string): Promise<string> {
  return new SignJWT({ account })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(adminId))
    .setIssuer(JWT_ISSUER)
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(JWT_SECRET);
}

export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
    });
    return payload as AdminTokenPayload;
  } catch {
    return null;
  }
}

export function hashPassword(plain: string): string {
  return hashSync(plain, 10);
}

export function verifyPassword(plain: string, hashed: string): boolean {
  return compareSync(plain, hashed);
}

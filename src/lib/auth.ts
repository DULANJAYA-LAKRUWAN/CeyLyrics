import crypto from 'crypto';
import { cookies } from 'next/headers';

export type AdminRole = 'ADMIN' | 'MODERATOR';

export interface SessionUser {
  typ: 'admin_session';
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export const SESSION_COOKIE_NAME = 'ceylyrics_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const VALID_ROLES: ReadonlySet<AdminRole> = new Set(['ADMIN', 'MODERATOR']);

function getSessionSecret(): Buffer {
  const baseSecret =
    process.env.CEYLYRICS_SESSION_SECRET ||
    (process.env.NODE_ENV !== 'production' ? 'ceylyrics-dev-only-session-secret-change-me' : '');

  if (!baseSecret) {
    throw new Error('CEYLYRICS_SESSION_SECRET must be set in production.');
  }

  // Domain-separated HMAC key so admin tokens can never be confused with other cookies
  return crypto.createHmac('sha256', baseSecret).update('ceylyrics:admin_session:v1').digest();
}

function safeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf-8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf-8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyCredentials(email: string, password: string): Omit<SessionUser, 'exp' | 'typ'> | null {
  const normalizedEmail = email.trim().toLowerCase();

  const adminEmail = (process.env.CEYLYRICS_ADMIN_EMAIL || (process.env.NODE_ENV !== 'production' ? 'admin@ceylyrics.com' : '')).toLowerCase();
  const adminPassword = process.env.CEYLYRICS_ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'ceylyrics-admin-2026' : '');

  if (adminEmail && adminPassword && safeStringEqual(normalizedEmail, adminEmail) && safeStringEqual(password, adminPassword)) {
    return { email: adminEmail, name: 'CeyLyrics Super Admin', role: 'ADMIN' };
  }

  const modEmail = (process.env.CEYLYRICS_MODERATOR_EMAIL || (process.env.NODE_ENV !== 'production' ? 'moderator@ceylyrics.com' : '')).toLowerCase();
  const modPassword = process.env.CEYLYRICS_MODERATOR_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'ceylyrics-mod-2026' : '');

  if (modEmail && modPassword && safeStringEqual(normalizedEmail, modEmail) && safeStringEqual(password, modPassword)) {
    return { email: modEmail, name: 'Content Moderator', role: 'MODERATOR' };
  }

  return null;
}

export function signSessionToken(user: Omit<SessionUser, 'exp' | 'typ'>): string {
  const payload: SessionUser = {
    ...user,
    typ: 'admin_session',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as Partial<SessionUser>;
    if (
      parsed.typ !== 'admin_session' ||
      typeof parsed.email !== 'string' ||
      !parsed.email ||
      typeof parsed.name !== 'string' ||
      !parsed.role ||
      !VALID_ROLES.has(parsed.role) ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed as SessionUser;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireSessionRole(allowedRoles: AdminRole[]): Promise<SessionUser | null> {
  const session = await getServerSession();
  if (!session || !allowedRoles.includes(session.role)) {
    return null;
  }
  return session;
}

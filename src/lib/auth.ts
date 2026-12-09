import crypto from 'crypto';
import { cookies } from 'next/headers';

export type AdminRole = 'ADMIN' | 'MODERATOR';

export interface SessionUser {
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export const SESSION_COOKIE_NAME = 'ceylyrics_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getSessionSecret(): string {
  if (process.env.CEYLYRICS_SESSION_SECRET) {
    return process.env.CEYLYRICS_SESSION_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CEYLYRICS_SESSION_SECRET must be set in production.');
  }
  return 'ceylyrics-dev-only-session-secret-change-me';
}

export function verifyCredentials(email: string, password: string): Omit<SessionUser, 'exp'> | null {
  const normalizedEmail = email.trim().toLowerCase();

  const adminEmail = (process.env.CEYLYRICS_ADMIN_EMAIL || (process.env.NODE_ENV !== 'production' ? 'admin@ceylyrics.com' : '')).toLowerCase();
  const adminPassword = process.env.CEYLYRICS_ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'ceylyrics-admin-2026' : '');

  if (adminEmail && adminPassword && normalizedEmail === adminEmail && password === adminPassword) {
    return { email: adminEmail, name: 'CeyLyrics Super Admin', role: 'ADMIN' };
  }

  const modEmail = (process.env.CEYLYRICS_MODERATOR_EMAIL || (process.env.NODE_ENV !== 'production' ? 'moderator@ceylyrics.com' : '')).toLowerCase();
  const modPassword = process.env.CEYLYRICS_MODERATOR_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'ceylyrics-mod-2026' : '');

  if (modEmail && modPassword && normalizedEmail === modEmail && password === modPassword) {
    return { email: modEmail, name: 'Content Moderator', role: 'MODERATOR' };
  }

  return null;
}

export function signSessionToken(user: Omit<SessionUser, 'exp'>): string {
  const payload: SessionUser = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionUser;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

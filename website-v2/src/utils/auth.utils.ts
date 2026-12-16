import type { UserRole } from '../types/models/user.model';
import type { AuthPortalRole, ApiErrorResponse } from '../pages/Auth/auth.types';
import { configs } from '../configs';

/** The teacher home page. Students never land in this app (see studentAppLoginUrl). */
export const TEACHER_HOME_PATH = '/dashboard';

/**
 * website-v2 has only teacher pages. Students sign in on the old app until Phase 5.
 */
export function studentAppLoginUrl(): string {
  return `${configs.studentAppUrl}/login?role=student`;
}

/**
 * Validates a post-login `redirect` target. Only same-origin absolute paths are
 * allowed so an attacker can't craft a `?redirect=https://evil.com` link that
 * sends a freshly-authenticated user off-site.
 */
export function sanitizeRedirect(value: string | null): string | null {
  if (!value) return null;
  // Must be an internal path; reject absolute URLs and protocol-relative "//".
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

/** Returns an error message when the account role does not match the auth portal. */
export function getRoleMismatchMessage(
  actual: UserRole | undefined,
  expected: UserRole,
): string | null {
  if (!actual || actual === expected) {
    return null;
  }

  return expected === 'STUDENT'
    ? 'This account is registered as a teacher. Please sign in using the Teacher tab.'
    : 'This account is registered as a student. Please sign in using the Student tab.';
}

export function parsePortalRole(value: string | null): AuthPortalRole | null {
  if (value === 'teacher' || value === 'student') {
    return value;
  }
  return null;
}

export function portalToUserRole(portal: AuthPortalRole): UserRole {
  return portal === 'student' ? 'STUDENT' : 'TEACHER';
}

export function authPath(tab: 'login' | 'signup', role: AuthPortalRole): string {
  return `${tab === 'login' ? '/login' : '/signup'}?role=${role}`;
}

export function parseApiError(err: unknown): string {
  const response = (err as ApiErrorResponse).response;
  if (!response)
    return 'Could not connect to the server. Please check your connection.';
  const { status, data } = response;
  if (status === 401) {
    const msg = data?.message;
    if (typeof msg === 'string') return msg;
    return 'Invalid email or password.';
  }
  if (status === 409) {
    const msg = data?.message;
    if (typeof msg === 'string') return msg;
    return 'This email is already registered.';
  }
  if (status === 400) {
    const msg = data.message;
    if (Array.isArray(msg)) {
      if (msg.some((m) => m.includes('longer than or equal to 8 characters')))
        return 'Password must be at least 8 characters long.';
      if (msg.some((m) => m.includes('must be an email')))
        return 'Invalid email format.';
      return msg[0] || 'Invalid request.';
    }
    return msg || 'Invalid request.';
  }
  return 'A server error occurred. Please try again later.';
}

export function calcStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw.length) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#EF4444', '#F59E0B', '#0485F7', '#00BC7D'];
  return { score, label: labels[score] ?? '', color: colors[score] ?? '' };
}

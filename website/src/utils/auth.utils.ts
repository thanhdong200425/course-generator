import type { UserRole } from '../types/models/user.model';

export function getHomePathForRole(role?: UserRole): string {
  return role === 'STUDENT' ? '/student-dashboard' : '/dashboard';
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

/** Stable 4-digit suffix from exam id (mock share codes until API exists). */
function stableDigitsFromId(examId: string): string {
  let hash = 0;
  for (let i = 0; i < examId.length; i++) {
    hash = (hash * 31 + examId.charCodeAt(i)) >>> 0;
  }
  return String((hash % 9000) + 1000);
}

/** Up to 4 uppercase letters from subject name; falls back to EXAM. */
export function subjectPrefixFromName(subjectName?: string | null): string {
  const letters = (subjectName ?? "")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 4);
  if (letters.length >= 2) return letters.padEnd(4, "X");
  return "EXAM";
}

export function buildInviteCode(
  examId: string,
  subjectName?: string | null,
): string {
  const prefix = subjectPrefixFromName(subjectName);
  const digits = stableDigitsFromId(examId);
  return `${prefix}-${digits}`;
}

export function inviteCodeToJoinSlug(inviteCode: string): string {
  return inviteCode.toLowerCase();
}

export function buildJoinUrl(inviteCode: string): string {
  const slug = inviteCodeToJoinSlug(inviteCode);
  return `${window.location.origin}/join/${slug}`;
}

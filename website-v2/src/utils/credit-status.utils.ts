export type CreditStatus = 'ok' | 'warning' | 'blocked';

export function getCreditStatus(
  used: number,
  quota: number,
  alertPct: number,
): CreditStatus {
  if (used >= quota) return 'blocked';
  if (used >= Math.floor((quota * alertPct) / 100)) return 'warning';
  return 'ok';
}

export function nextCreditResetLabel(): string {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return next.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

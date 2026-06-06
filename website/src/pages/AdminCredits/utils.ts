import type { CreditStatus } from './types';

export function fmtUSD(n: number): string {
  if (n === 0) return '$0.00';
  if (n < 0.01) return `$${n.toFixed(4)}`;
  if (n < 1) return `$${n.toFixed(3)}`;
  return `$${n.toFixed(2)}`;
}

export function fmtK(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

export function dtFmt(d: Date): string {
  return (
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  );
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getStatus(used: number, quota: number, alertPct: number): CreditStatus {
  if (used >= quota) return 'blocked';
  if (used >= Math.floor((quota * alertPct) / 100)) return 'warning';
  return 'ok';
}

/** The current calendar month, e.g. "June" (quota resets monthly). */
export function currentMonthLabel(): string {
  return new Date().toLocaleDateString('en-US', { month: 'long' });
}

/** First day of next month, e.g. "Jul 1, 2026". */
export function nextResetLabel(): string {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return next.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#0485F7,#0162DD)',
  'linear-gradient(135deg,#8B5CF6,#7C3AED)',
  'linear-gradient(135deg,#00BC7D,#059669)',
  'linear-gradient(135deg,#F59E0B,#D97706)',
  'linear-gradient(135deg,#EF4444,#DC2626)',
  'linear-gradient(135deg,#F59E0B,#EF4444)',
  'linear-gradient(135deg,#0485F7,#8B5CF6)',
];

export function gradientFor(index: number): string {
  return AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
}

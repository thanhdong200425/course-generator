export const BackIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M7.5 2.5L4 6l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M2 11h10M2 11l1-3.5 6-6a1.4 1.4 0 0 1 2 2l-6 6L2 11z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ShareIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <circle cx="3.5" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="10.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="10.5" cy="10.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M5 6.3l4-2M5 7.7l4 2" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const RegenerateIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M11.5 6a4.5 4.5 0 1 1-1.4-3.2M11.5 1.5V4h-2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 14 14"
    fill="none"
    style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
  >
    <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

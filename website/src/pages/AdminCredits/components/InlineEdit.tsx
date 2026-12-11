import { useState } from 'react';

interface InlineEditProps {
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
}

/** Click-to-edit numeric value. Commits on Enter/blur, cancels on Escape. */
export default function InlineEdit({ value, onChange, suffix = '', min = 1, max = 9999 }: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  function commit() {
    const n = parseInt(draft, 10);
    if (!isNaN(n) && n >= min && n <= max) onChange(n);
    setEditing(false);
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={draft}
        style={{ width: `${Math.max(draft.length, 2) + 2}ch` }}
        className="font-['Inter'] text-[13px] font-semibold text-[#111218] border-[1.5px] border-[#0485F7] rounded-[7px] px-2 py-0.5 bg-white outline-none shadow-[0_0_0_3px_rgba(4,133,247,0.10)]"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') setEditing(false);
        }}
      />
    );
  }

  return (
    <span
      onClick={() => {
        setDraft(String(value));
        setEditing(true);
      }}
      className="group inline-flex items-center gap-1 text-[13px] font-semibold text-[#111218] px-2 py-[3px] rounded-[7px] cursor-pointer border-[1.5px] border-transparent transition-all duration-100 select-none hover:border-[#E4E5E9] hover:bg-[#F2F3F5]"
    >
      {value}
      {suffix}
      <svg
        width="10"
        height="10"
        viewBox="0 0 10 10"
        fill="none"
        className="opacity-0 transition-opacity duration-100 shrink-0 group-hover:opacity-60"
      >
        <path d="M7 1.5l1.5 1.5L3 8.5 1 9l.5-2L7 1.5z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

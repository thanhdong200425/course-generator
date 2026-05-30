interface Props {
  message?: string;
}

export default function FieldErrorMessage({ message }: Props) {
  if (!message) return null;
  return (
    <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
        <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M6 4v3M6 8.5v.5"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
      {message}
    </p>
  );
}

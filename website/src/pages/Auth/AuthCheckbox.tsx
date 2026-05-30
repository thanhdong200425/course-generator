interface AuthCheckboxProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  accentColor?: string;
  align?: "center" | "start";
  children: React.ReactNode;
}

export default function AuthCheckbox({
  checked,
  onChange,
  accentColor = "#0485F7",
  align = "center",
  children,
}: AuthCheckboxProps) {
  return (
    <label
      className={`flex ${align === "start" ? "items-start py-1" : "items-center"} gap-2 cursor-pointer select-none`}
      onClick={() => onChange(!checked)}
    >
      <div
        className={`w-4 h-4 rounded-[4px] flex items-center justify-center flex-shrink-0 ${align === "start" ? "mt-0.5" : ""} transition-all duration-150`}
        style={{
          background: checked ? accentColor : "#fff",
          boxShadow: checked
            ? "none"
            : "0 0 0 1px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)",
        }}
      >
        {checked && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path
              d="M2 5l2 2 4-4"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      {children}
    </label>
  );
}

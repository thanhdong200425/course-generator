const LogoMark = () => (
  <div
    className="w-[28px] h-[28px] rounded-[7px] flex items-center justify-center flex-shrink-0"
    style={{
      background: "#0056D2",
      boxShadow: "0 0 0 1px rgba(0,86,210,0.2), 0 2px 8px rgba(0,86,210,0.3)",
    }}
  >
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
      <path d="M10 2L3 6v8l7 4 7-4V6L10 2z" stroke="white" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M10 2v12M3 6l7 4 7-4" stroke="white" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  </div>
);

export const JoinExamNavbar = () => {
  return (
    <header className="absolute top-0 left-0 right-0 flex items-center px-6 py-4 z-10">
      <div className="flex items-center gap-2">
        <LogoMark />
        <span
          className="font-semibold text-[15px] text-[#1A1D23]"
          style={{ letterSpacing: "-0.3px" }}
        >
          TestMaker
        </span>
        <div className="w-[6px] h-[6px] rounded-full bg-[#0056D2] mb-[1px]" />
      </div>
    </header>
  );
};

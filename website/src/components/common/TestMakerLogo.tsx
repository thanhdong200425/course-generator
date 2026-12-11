const TestMakerLogo = () => (
  <div className="flex items-center gap-2">
    <img
      src="/favicon-48.png"
      alt="TestMaker"
      className="w-[28px] h-[28px] object-contain flex-shrink-0"
    />
    <span className="font-semibold text-[15px] text-[#1A1D23]" style={{ letterSpacing: "-0.3px" }}>
      TestMaker
    </span>
    <div className="w-[6px] h-[6px] rounded-full bg-[#0056D2] mb-[1px]" />
  </div>
);

export default TestMakerLogo;

interface Props {
  text?: string;
}

export default function TextDivider({ text = "or continue with" }: Props) {
  return (
    <div
      className="flex items-center gap-2.5 my-5 text-[11px] font-medium uppercase"
      style={{ color: "#8A8D96", letterSpacing: "0.5px" }}
    >
      <div className="flex-1 h-px" style={{ background: "#E4E5E9" }} />
      {text}
      <div className="flex-1 h-px" style={{ background: "#E4E5E9" }} />
    </div>
  );
}

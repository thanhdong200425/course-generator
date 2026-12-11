interface SettingsRowProps {
  label: string;
  value: React.ReactNode;
}

export default function SettingsRow({ label, value }: SettingsRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
      <dt className="text-[12.5px] font-medium text-[#8A8D96]">{label}</dt>
      <dd className="text-[13px] font-semibold text-[#111218]">{value}</dd>
    </div>
  );
}

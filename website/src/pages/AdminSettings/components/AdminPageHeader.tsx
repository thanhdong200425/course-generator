interface AdminPageHeaderProps {
  title: string;
  description: string;
}

export default function AdminPageHeader({ title, description }: AdminPageHeaderProps) {
  return (
    <header className="mb-7">
      <h1 className="mb-0.5 font-['Work_Sans'] text-[22px] font-bold tracking-[-0.4px] text-[#111218]">
        {title}
      </h1>
      <p className="text-[12.5px] text-[#8A8D96]">{description}</p>
    </header>
  );
}

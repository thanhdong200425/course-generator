import { useTranslation } from 'react-i18next';

export default function CreditsEmptyState() {
  const { t } = useTranslation();
  return (
    <div className="flex-1 flex items-center justify-center bg-[#F2F3F5]">
      <div className="flex flex-col items-center justify-center gap-2.5 text-[#8A8D96] p-10 text-center">
        <svg width="52" height="52" viewBox="0 0 52 52" fill="none" className="opacity-25">
          <circle cx="26" cy="26" r="22" stroke="#111218" strokeWidth="1.5" />
          <circle cx="26" cy="26" r="9" stroke="#111218" strokeWidth="1.5" />
          <path
            d="M26 4v4M26 44v4M4 26h4M44 26h4M10 10l2.8 2.8M39.2 39.2l2.8 2.8M39.2 12.8l2.8-2.8M10 42l2.8-2.8"
            stroke="#111218"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <div className="text-[14px] font-medium text-[#5C5E64] mt-1">{t('adminCredits.emptyState.title')}</div>
        <div className="text-[12.5px] max-w-[260px]">
          {t('adminCredits.emptyState.description')}
        </div>
      </div>
    </div>
  );
}

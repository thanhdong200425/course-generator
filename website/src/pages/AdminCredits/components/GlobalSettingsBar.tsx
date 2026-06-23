import { Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import InlineEdit from './InlineEdit';
import { MODEL_LABEL, IN_PRICE_LABEL, OUT_PRICE_LABEL } from '../constants';

interface GlobalSettingsBarProps {
  defQuota: number;
  alertPct: number;
  onDefQuotaChange: (n: number) => void;
  onAlertPctChange: (n: number) => void;
}

const Divider = () => <div className="w-px h-[22px] bg-[#E4E5E9]" />;

export default function GlobalSettingsBar({
  defQuota,
  alertPct,
  onDefQuotaChange,
  onAlertPctChange,
}: GlobalSettingsBarProps) {
  const { t } = useTranslation();
  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] px-5 py-[13px] flex items-center flex-wrap">
      <div className="flex items-center gap-[7px] pl-1 pr-[14px] py-[5px]">
        <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.globalSettings.defaultQuota')}</span>
        <InlineEdit value={defQuota} onChange={onDefQuotaChange} suffix={t('adminCredits.globalSettings.defaultQuotaSuffix')} min={1} max={9999} />
      </div>

      <Divider />

      <div className="flex items-center gap-[7px] px-[14px] py-[5px]">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M6 1.5L1 10.5h10L6 1.5z" stroke="#F59E0B" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M6 6.5V4.5M6 8.5v.3" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.globalSettings.alertThreshold')}</span>
        <InlineEdit value={alertPct} onChange={onAlertPctChange} suffix={t('adminCredits.globalSettings.alertThresholdSuffix')} min={10} max={99} />
      </div>

      <Divider />

      <div className="flex items-center gap-[7px] px-[14px] py-[5px]">
        <span className="inline-flex items-center gap-[5px] text-[11.5px] font-semibold bg-[rgba(4,133,247,0.08)] text-[#0485F7] px-[9px] py-[3px] rounded-[20px]">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="5" cy="5" r="1.8" fill="currentColor" />
          </svg>
          {MODEL_LABEL}
        </span>
      </div>

      <div className="flex items-center gap-[7px] px-[14px] py-[5px]">
        <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.globalSettings.input')}</span>
        <span className="text-[13px] font-semibold text-[#5C5E64]">{IN_PRICE_LABEL}</span>
      </div>

      <div className="flex items-center gap-[7px] px-[14px] py-[5px]">
        <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.globalSettings.output')}</span>
        <span className="text-[13px] font-semibold text-[#5C5E64]">{OUT_PRICE_LABEL}</span>
      </div>

      <Divider />

      <div className="flex items-center px-[14px] py-[5px]">
        <Chip
          variant="secondary"
          className="h-[24px]! rounded-[20px] border-none bg-[rgba(139,92,246,0.10)] text-[#8B5CF6] text-[11.5px] font-semibold px-[10px]"
        >
          <div className="flex items-center gap-[5px]">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M4.4 6h3.2M6 4.4v3.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            {t('adminCredits.globalSettings.creditEquivalence')}
          </div>
        </Chip>
      </div>

      <Divider />

      <div className="flex items-center gap-[7px] px-[14px] py-[5px]">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <rect x="1" y="1.5" width="10" height="9" rx="1.5" stroke="#8A8D96" strokeWidth="1.2" />
          <path d="M3.5 1v1.5M8.5 1v1.5M1 5h10" stroke="#8A8D96" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.globalSettings.resets')}</span>
        <span className="text-[13px] font-semibold text-[#5C5E64]">{t('adminCredits.globalSettings.resetsValue')}</span>
      </div>
    </div>
  );
}

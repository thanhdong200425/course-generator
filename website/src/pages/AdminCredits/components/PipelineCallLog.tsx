import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { dtFmt, fmtUSD } from '../utils';
import type { CallLog } from '../types';

export default function PipelineCallLog({
  logs,
  loading = false,
}: {
  logs: CallLog[];
  loading?: boolean;
}) {
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  const visibleLogs = showAll ? logs : logs.slice(0, 12);

  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] overflow-hidden">
      <div className="px-[22px] py-4 border-b border-[#E4E5E9] flex items-center justify-between">
        <div className="font-['Work_Sans'] text-[15px] font-bold tracking-[-0.2px] text-[#111218]">
          {t('adminCredits.callLog.heading')}
        </div>
        <div className="text-[12px] text-[#8A8D96]">{t('adminCredits.callLog.callsThisMonth', { count: logs.length })}</div>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="w-9 text-left text-[10.5px] font-semibold tracking-[0.5px] uppercase text-[#8A8D96] px-[22px] py-[10px] border-b border-[#E4E5E9] bg-[#FAFBFC] whitespace-nowrap">
              {t('adminCredits.callLog.colNumber')}
            </th>
            <th className="text-left text-[10.5px] font-semibold tracking-[0.5px] uppercase text-[#8A8D96] px-[22px] py-[10px] border-b border-[#E4E5E9] bg-[#FAFBFC] whitespace-nowrap">
              {t('adminCredits.callLog.colDateTime')}
            </th>
            <th className="text-right text-[10.5px] font-semibold tracking-[0.5px] uppercase text-[#8A8D96] px-[22px] py-[10px] border-b border-[#E4E5E9] bg-[#FAFBFC] whitespace-nowrap">
              {t('adminCredits.callLog.colPromptTokens')}
            </th>
            <th className="text-right text-[10.5px] font-semibold tracking-[0.5px] uppercase text-[#8A8D96] px-[22px] py-[10px] border-b border-[#E4E5E9] bg-[#FAFBFC] whitespace-nowrap">
              {t('adminCredits.callLog.colCompletionTokens')}
            </th>
            <th className="text-right text-[10.5px] font-semibold tracking-[0.5px] uppercase text-[#8A8D96] px-[22px] py-[10px] border-b border-[#E4E5E9] bg-[#FAFBFC] whitespace-nowrap">
              {t('adminCredits.callLog.colCost')}
            </th>
          </tr>
        </thead>
        <tbody>
          {(loading || logs.length === 0) && (
            <tr>
              <td
                colSpan={5}
                className="px-[22px] py-8 text-center text-[12.5px] text-[#8A8D96]"
              >
                {loading ? t('adminCredits.loading.calls') : t('adminCredits.callLog.emptyMonth')}
              </td>
            </tr>
          )}
          {!loading &&
            visibleLogs.map((log, i) => (
            <tr key={log.id} className="hover:bg-[#FAFBFC]">
              <td className="px-[22px] py-[10px] border-b border-[#F0F1F3]">
                <span className="text-[11px] font-medium text-[#8A8D96]">{i + 1}</span>
              </td>
              <td className="px-[22px] py-[10px] border-b border-[#F0F1F3]">
                <span className="text-[12.5px] text-[#5C5E64]">{dtFmt(log.date)}</span>
              </td>
              <td className="px-[22px] py-[10px] border-b border-[#F0F1F3] text-right">
                <span className="font-['Work_Sans'] text-[13px] font-semibold text-[#111218]">
                  {log.promptTokens.toLocaleString()}
                </span>
              </td>
              <td className="px-[22px] py-[10px] border-b border-[#F0F1F3] text-right">
                <span className="font-['Work_Sans'] text-[13px] font-semibold text-[#111218]">
                  {log.completionTokens.toLocaleString()}
                </span>
              </td>
              <td className="px-[22px] py-[10px] border-b border-[#F0F1F3] text-right">
                <span className="font-['Work_Sans'] text-[13px] font-semibold text-[#111218]">
                  {fmtUSD(log.cost)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!showAll && logs.length > 12 && (
        <div className="flex justify-center p-[14px] border-t border-[#E4E5E9]">
          <button
            onClick={() => setShowAll(true)}
            className="text-[12.5px] font-medium text-[#0485F7] px-5 py-[7px] rounded-lg border border-[rgba(4,133,247,0.22)] transition-colors duration-100 hover:bg-[rgba(4,133,247,0.06)]"
          >
            {t('adminCredits.callLog.showAll', { count: logs.length })}
          </button>
        </div>
      )}
    </div>
  );
}

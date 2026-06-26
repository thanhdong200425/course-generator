import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@heroui/react';
import { MetricCard } from './components/MetricCard';
import { ScoreChart } from './components/ScoreChart';
import { TestComparison } from './components/TestComparison';
import {
  useStudentAnalyticsMetricsQuery,
  useStudentScoreHistoryQuery,
} from '../../services/student-analytics.service';
import type { StudentAnalyticsRange } from '../../types/dtos/student-analytics.dto';

type RangeKey = '7d' | '30d' | '3m' | 'All';
const RANGE_KEYS: RangeKey[] = ['7d', '30d', '3m', 'All'];
const RANGE_I18N: Record<RangeKey, string> = {
  '7d': 'studentDashboard.ranges.7d',
  '30d': 'studentDashboard.ranges.30d',
  '3m': 'studentDashboard.ranges.3m',
  'All': 'studentDashboard.ranges.all',
};

function toApiRange(range: RangeKey): StudentAnalyticsRange {
  return range === 'All' ? 'all' : range;
}

function formatScore(value: number | null | undefined): string {
  if (value == null) return '—';
  return value.toFixed(1);
}

function MetricsSkeleton() {
  return (
    <div className="sd-metrics-row">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="sd-metric-card h-[118px] rounded-2xl" />
      ))}
    </div>
  );
}

function EmptyState() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="sd-empty-state">
      <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
        <rect x="12" y="10" width="46" height="60" rx="9" fill="#F0F1F4" stroke="#E4E5E9" strokeWidth="1.5" />
        <rect x="22" y="24" width="26" height="5" rx="2.5" fill="#D8DAE0" />
        <rect x="22" y="33" width="20" height="4" rx="2" fill="#D8DAE0" />
        <rect x="22" y="41" width="24" height="4" rx="2" fill="#D8DAE0" />
        <rect x="22" y="49" width="16" height="4" rx="2" fill="#D8DAE0" />
        <circle cx="62" cy="60" r="20" fill="#EEF5FE" stroke="#0485F7" strokeWidth="1.5" opacity="0.9" />
        <path d="M62 50v11M62 64v3" stroke="#0485F7" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <div>
        <h2>{t('studentDashboard.analytics.empty.title')}</h2>
        <p>{t('studentDashboard.analytics.empty.description')}</p>
      </div>
      <button
        type="button"
        className="sd-empty-cta"
        onClick={() => navigate('/join')}
      >
        {t('studentDashboard.analytics.empty.cta')}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 7h8M8 4l3 3-3 3" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

/** Metric cards use a fixed window; chart tabs have their own range. */
const METRICS_RANGE: StudentAnalyticsRange = '30d';

export const AnalyticsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [chartRange, setChartRange] = useState<RangeKey>('30d');
  const chartApiRange = toApiRange(chartRange);

  const { data: metrics, isLoading, isError } =
    useStudentAnalyticsMetricsQuery(METRICS_RANGE);
  const {
    data: scoreHistoryData,
    isLoading: isChartLoading,
    isError: isChartError,
  } = useStudentScoreHistoryQuery({
    enabled: !isLoading && !isError && !!metrics?.hasData,
  });

  const chartPoints = scoreHistoryData?.scoreHistory[chartApiRange] ?? [];

  const firstName =
    metrics?.studentName?.split(/\s+/)[0] ??
    t('studentDashboard.analytics.defaultName');
  const showEmpty = !isLoading && !isError && metrics && !metrics.hasData;

  return (
    <>
      <div className="sd-page-header">
        <div>
          <div className="sd-page-title">{t('studentDashboard.analytics.title')}</div>
          <div className="sd-page-subtitle">
            {t('studentDashboard.analytics.subtitle', { name: firstName })}
          </div>
        </div>
        <button
          type="button"
          className="sd-header-cta"
          onClick={() => navigate('/join')}
        >
          {t('studentDashboard.analytics.joinExam')}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path
              d="M3 7h8M8 4l3 3-3 3"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {isLoading ? (
        <MetricsSkeleton />
      ) : isError ? (
        <div className="sd-section-card sd-error-banner">
          {t('studentDashboard.analytics.loadError')}
        </div>
      ) : showEmpty ? (
        <EmptyState />
      ) : metrics ? (
        <>
          <div className="sd-metrics-row">
            <MetricCard
              label={t('studentDashboard.metrics.averageScore')}
              value={formatScore(metrics.averageScore)}
              unit={t('studentDashboard.units.outOfTen')}
              iconBg="rgba(4,133,247,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 10l3-3.5 2.5 2.5 3-4L12 2" stroke="#0485F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M1 13h12" stroke="#0485F7" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              }
              delta={metrics.averageScoreDelta}
              deltaUnit={t('studentDashboard.units.pts')}
              deltaLabel={t('studentDashboard.metrics.vsLastPeriod')}
            />
            <MetricCard
              label={t('studentDashboard.metrics.highestScore')}
              value={formatScore(metrics.highestScore)}
              unit={t('studentDashboard.units.outOfTen')}
              iconBg="rgba(245,158,11,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1l1.5 4.2H13l-3.7 2.7 1.4 4.3L7 9.3 3.3 12.2l1.4-4.3L1 5.2h4.5L7 1Z" stroke="#F59E0B" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
              }
              delta={null}
              deltaUnit=""
              deltaLabel={metrics.highestScoreExamTitle ?? t('studentDashboard.metrics.bestAttempt')}
            />
            <MetricCard
              label={t('studentDashboard.metrics.avgCompletion')}
              value={formatScore(metrics.avgCompletionMinutes)}
              unit={t('studentDashboard.units.min')}
              iconBg="rgba(0,188,125,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7.5" r="5" stroke="#00BC7D" strokeWidth="1.3" />
                  <path d="M7 5v3l1.5 1.5" stroke="#00BC7D" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              }
              delta={metrics.avgCompletionDeltaMinutes}
              deltaUnit={t('studentDashboard.units.min')}
              deltaLabel={t('studentDashboard.metrics.vsClassAvg')}
            />
            <MetricCard
              label={t('studentDashboard.metrics.accuracyRate')}
              value={formatScore(metrics.accuracyRate)}
              unit={t('studentDashboard.units.outOfTen')}
              iconBg="rgba(139,92,246,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="5.5" stroke="#8B5CF6" strokeWidth="1.3" />
                  <path d="M4.5 7l2 2 3-4" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              delta={metrics.accuracyRateDelta}
              deltaUnit={t('studentDashboard.units.pts')}
              deltaLabel={t('studentDashboard.metrics.vsLastPeriod')}
            />
          </div>

          <div className="sd-section-card">
            <div className="sd-sc-header">
              <div>
                <div className="sd-sc-title">{t('studentDashboard.analytics.scoreHistory.title')}</div>
                <div className="sd-sc-sub">{t('studentDashboard.analytics.scoreHistory.subtitle')}</div>
              </div>
              <div className="sd-range-tabs">
                {RANGE_KEYS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`sd-range-tab${chartRange === k ? ' sd-range-tab-act' : ''}`}
                    onClick={() => setChartRange(k)}
                  >
                    {t(RANGE_I18N[k])}
                  </button>
                ))}
              </div>
            </div>
            <div className="sd-chart-wrap" key={chartRange}>
              {isChartLoading ? (
                <Skeleton className="h-[200px] w-full rounded-xl" />
              ) : isChartError ? (
                <p className="sd-chart-empty">{t('studentDashboard.analytics.scoreHistory.loadError')}</p>
              ) : chartPoints.length > 0 ? (
                <ScoreChart data={chartPoints} rangeKey={chartRange} />
              ) : (
                <p className="sd-chart-empty">{t('studentDashboard.analytics.scoreHistory.empty')}</p>
              )}
            </div>
          </div>

          <TestComparison enabled={!!metrics?.hasData} />
        </>
      ) : null}
    </>
  );
};

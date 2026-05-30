import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
const RANGES: [RangeKey, string][] = [
  ['7d', '7 days'],
  ['30d', '30 days'],
  ['3m', '3 months'],
  ['All', 'All time'],
];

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
        <h2>No test data yet</h2>
        <p>
          Take your first test to start tracking your scores,<br />
          completion times, and improvement over time.
        </p>
      </div>
      <button
        type="button"
        className="sd-empty-cta"
        onClick={() => navigate('/join')}
      >
        Join an exam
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

  const firstName = metrics?.studentName?.split(/\s+/)[0] ?? 'there';
  const showEmpty = !isLoading && !isError && metrics && !metrics.hasData;

  return (
    <>
      <div className="sd-page-header">
        <div>
          <div className="sd-page-title">Learning Analytics</div>
          <div className="sd-page-subtitle">
            Hi {firstName} — here&apos;s your performance summary.
          </div>
        </div>
      </div>

      {isLoading ? (
        <MetricsSkeleton />
      ) : isError ? (
        <div className="sd-section-card sd-error-banner">
          Could not load analytics. Please try again later.
        </div>
      ) : showEmpty ? (
        <EmptyState />
      ) : metrics ? (
        <>
          <div className="sd-metrics-row">
            <MetricCard
              label="Average Score"
              value={formatScore(metrics.averageScore)}
              unit="/10"
              iconBg="rgba(4,133,247,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 10l3-3.5 2.5 2.5 3-4L12 2" stroke="#0485F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M1 13h12" stroke="#0485F7" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              }
              delta={metrics.averageScoreDelta}
              deltaUnit=" pts"
              deltaLabel="vs last period"
            />
            <MetricCard
              label="Highest Score"
              value={formatScore(metrics.highestScore)}
              unit="/10"
              iconBg="rgba(245,158,11,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1l1.5 4.2H13l-3.7 2.7 1.4 4.3L7 9.3 3.3 12.2l1.4-4.3L1 5.2h4.5L7 1Z" stroke="#F59E0B" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
              }
              delta={null}
              deltaUnit=""
              deltaLabel={metrics.highestScoreExamTitle ?? 'Best attempt'}
            />
            <MetricCard
              label="Avg Completion"
              value={formatScore(metrics.avgCompletionMinutes)}
              unit=" min"
              iconBg="rgba(0,188,125,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7.5" r="5" stroke="#00BC7D" strokeWidth="1.3" />
                  <path d="M7 5v3l1.5 1.5" stroke="#00BC7D" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              }
              delta={metrics.avgCompletionDeltaMinutes}
              deltaUnit=" min"
              deltaLabel="vs class avg"
            />
            <MetricCard
              label="Accuracy Rate"
              value={formatScore(metrics.accuracyRate)}
              unit="/10"
              iconBg="rgba(139,92,246,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="5.5" stroke="#8B5CF6" strokeWidth="1.3" />
                  <path d="M4.5 7l2 2 3-4" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              delta={metrics.accuracyRateDelta}
              deltaUnit=" pts"
              deltaLabel="vs last period"
            />
          </div>

          <div className="sd-section-card">
            <div className="sd-sc-header">
              <div>
                <div className="sd-sc-title">Score History</div>
                <div className="sd-sc-sub">Your performance over time</div>
              </div>
              <div className="sd-range-tabs">
                {RANGES.map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    className={`sd-range-tab${chartRange === k ? ' sd-range-tab-act' : ''}`}
                    onClick={() => setChartRange(k)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="sd-chart-wrap" key={chartRange}>
              {isChartLoading ? (
                <Skeleton className="h-[200px] w-full rounded-xl" />
              ) : isChartError ? (
                <p className="sd-chart-empty">Could not load score history.</p>
              ) : chartPoints.length > 0 ? (
                <ScoreChart data={chartPoints} rangeKey={chartRange} />
              ) : (
                <p className="sd-chart-empty">No scores in this period yet.</p>
              )}
            </div>
          </div>

          <TestComparison enabled={!!metrics?.hasData} />
        </>
      ) : null}
    </>
  );
};

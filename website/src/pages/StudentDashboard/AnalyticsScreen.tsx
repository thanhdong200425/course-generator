import React, { useState } from 'react';
import { MetricCard } from './components/MetricCard';
import { ScoreChart } from './components/ScoreChart';
import { TestComparison } from './components/TestComparison';
import { CHART_DATA } from './mock';

type RangeKey = '7d' | '30d' | '3m' | 'All';
const RANGES: [RangeKey, string][] = [['7d', '7 days'], ['30d', '30 days'], ['3m', '3 months'], ['All', 'All time']];

function EmptyState() {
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
      <button className="sd-empty-cta">
        Browse Available Tests
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 7h8M8 4l3 3-3 3" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

export const AnalyticsScreen: React.FC = () => {
  const [range, setRange] = useState<RangeKey>('30d');
  const [isEmpty, setIsEmpty] = useState(false);

  return (
    <>
      <div className="sd-page-header">
        <div>
          <div className="sd-page-title">Learning Analytics</div>
          <div className="sd-page-subtitle">Hi Alex — here's your performance summary.</div>
        </div>
        <div className="sd-demo-pill" onClick={() => setIsEmpty(v => !v)}>
          <div className={`sd-dp-track${isEmpty ? ' sd-dp-track-on' : ''}`}>
            <div className="sd-dp-thumb" />
          </div>
          Preview empty state
        </div>
      </div>

      {isEmpty ? (
        <EmptyState />
      ) : (
        <>
          {/* Metric cards */}
          <div className="sd-metrics-row">
            <MetricCard
              label="Average Score" value="7.8" unit="/10"
              iconBg="rgba(4,133,247,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 10l3-3.5 2.5 2.5 3-4L12 2" stroke="#0485F7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M1 13h12" stroke="#0485F7" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              }
              delta={0.3} deltaUnit=" pts" deltaLabel="vs last period"
            />
            <MetricCard
              label="Highest Score" value="9.6" unit="/10"
              iconBg="rgba(245,158,11,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1l1.5 4.2H13l-3.7 2.7 1.4 4.3L7 9.3 3.3 12.2l1.4-4.3L1 5.2h4.5L7 1Z" stroke="#F59E0B" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
              }
              delta={0} deltaUnit="" deltaLabel="Unit 4 Quiz"
            />
            <MetricCard
              label="Avg Completion" value="14.2" unit=" min"
              iconBg="rgba(0,188,125,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7.5" r="5" stroke="#00BC7D" strokeWidth="1.3" />
                  <path d="M7 5v3l1.5 1.5" stroke="#00BC7D" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              }
              delta={-2.1} deltaUnit=" min" deltaLabel="vs class avg"
            />
            <MetricCard
              label="Accuracy Rate" value="8.2" unit="/10"
              iconBg="rgba(139,92,246,0.10)"
              icon={
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="5.5" stroke="#8B5CF6" strokeWidth="1.3" />
                  <path d="M4.5 7l2 2 3-4" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              delta={0.2} deltaUnit=" pts" deltaLabel="vs last period"
            />
          </div>

          {/* Score history */}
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
                    className={`sd-range-tab${range === k ? ' sd-range-tab-act' : ''}`}
                    onClick={() => setRange(k)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="sd-chart-wrap" key={range}>
              <ScoreChart data={CHART_DATA[range]} rangeKey={range} />
            </div>
          </div>

          {/* Test comparison */}
          <TestComparison />
        </>
      )}
    </>
  );
};

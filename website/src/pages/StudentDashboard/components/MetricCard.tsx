import React from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  iconBg: string;
  delta?: number | null;
  deltaUnit: string;
  deltaLabel: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label, value, unit, icon, iconBg, delta, deltaUnit, deltaLabel,
}) => {
  const up = delta != null && delta > 0;
  const down = delta != null && delta < 0;
  const deltaClass = up ? 'sd-delta-up' : down ? 'sd-delta-down' : 'sd-delta-neu';
  const arrow = up ? '▲' : down ? '▼' : '→';

  return (
    <div className="sd-metric-card">
      <div className="sd-mc-top">
        <span className="sd-mc-label">{label}</span>
        <div className="sd-mc-icon" style={{ background: iconBg }}>{icon}</div>
      </div>
      <div className="sd-mc-value">
        {value}<em>{unit}</em>
      </div>
      <div className="sd-mc-footer">
        {delta != null && (
          <span className={`sd-mc-delta ${deltaClass}`}>
            {arrow} {Math.abs(delta).toFixed(1)}{deltaUnit}
          </span>
        )}
        <span className={delta == null ? 'sd-mc-footer-label-only' : undefined}>
          {deltaLabel}
        </span>
      </div>
    </div>
  );
};

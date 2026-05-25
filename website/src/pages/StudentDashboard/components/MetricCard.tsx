import React from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  iconBg: string;
  delta: number;
  deltaUnit: string;
  deltaLabel: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label, value, unit, icon, iconBg, delta, deltaUnit, deltaLabel,
}) => {
  const up = delta > 0;
  const down = delta < 0;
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
        <span className={`sd-mc-delta ${deltaClass}`}>
          {arrow} {Math.abs(delta)}{deltaUnit}
        </span>
        <span>{deltaLabel}</span>
      </div>
    </div>
  );
};

import React from "react";
import { Card } from "@heroui/react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub: string;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, sub, color }) => (
  <Card>
    <Card.Content className="flex flex-col gap-2 p-5">
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
      <div className="flex items-end justify-between gap-2 mt-auto">
        <span className="text-2xl font-bold leading-none" style={{ color: color ?? "#1e293b" }}>
          {value}
        </span>
        <span className="text-xs text-gray-400 mb-0.5">{sub}</span>
      </div>
    </Card.Content>
  </Card>
);

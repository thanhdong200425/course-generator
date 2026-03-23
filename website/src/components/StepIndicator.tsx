import React from 'react';

export interface StepConfig {
  number: number;
  label: string;
  subtitle: string;
  active?: boolean;
}

interface StepIndicatorProps {
  steps: StepConfig[];
}

const SparkleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
  </svg>
);

export const StepIndicator: React.FC<StepIndicatorProps> = ({ steps }) => {
  return (
    <div className="bg-white/75 border border-slate-200/80 rounded-2xl px-8 py-4 shadow-[0px_1px_3px_0px_rgba(15,23,42,0.05),0px_4px_16px_0px_rgba(15,23,42,0.04)] backdrop-blur-sm">
      <div className="flex items-center gap-4">
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                className={`h-10 w-10 shrink-0 rounded-full border flex items-center justify-center text-sm font-semibold ${
                  step.active
                    ? 'bg-linear-to-br from-blue-500 to-indigo-600 text-white border-blue-500 shadow-[0_4px_12px_rgba(79,70,229,0.35)]'
                    : 'bg-slate-50/90 text-slate-400 border-slate-300/70'
                }`}
              >
                {step.active ? <SparkleIcon /> : step.number}
              </div>
              <div className="min-w-0">
                <p className={`text-[13px] leading-4 font-semibold ${step.active ? 'text-blue-700' : 'text-slate-400'}`}>
                  {step.label}
                </p>
                <p className={`text-[11px] leading-4 ${step.active ? 'text-blue-500' : 'text-slate-400'}`}>
                  {step.subtitle}
                </p>
              </div>
            </div>
            {index < steps.length - 1 && <div className="h-px w-20 bg-slate-300/60" />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};


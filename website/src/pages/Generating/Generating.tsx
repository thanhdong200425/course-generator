import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from '@gravity-ui/icons';
import {
  Card,
  Spinner,
  Chip
} from "@heroui/react";
import { DashboardLayout } from '../../layouts/DashboardLayout';
import '../../styles/pages/generating.css';

const steps = [
  { id: '01', label: 'Config' },
  { id: '02', label: 'Generating' },
  { id: '03', label: 'Review' }
];

const Generating: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const totalTime = 15000; // 15 seconds
    const intervalTime = 100; // Update every 100ms
    const increment = (100 / (totalTime / intervalTime));

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => navigate('/review'), 500);
          return 100;
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <DashboardLayout backgroundColor="#F8F9FA">
      <div className="generating-container">

        {/* Stepper */}
        <div className="upload-hub-stepper w-full max-w-[800px] !mb-12">
          {steps.map((step, index) => {
            const isCompleted = index < 1;
            const isActive = index === 1;
            return (
              <div key={step.id} className={`step-item ${isActive || isCompleted ? 'step-active' : 'step-inactive'}`}>
                <div className="step-number">{isCompleted ? <Check width={16} height={16} /> : step.id}</div>
                <div className="step-label">{step.label}</div>
              </div>
            );
          })}
        </div>

        <Card className="generating-card">
          <div className="progress-container">
            <svg className="progress-svg w-[160px] h-[160px]" viewBox="0 0 100 100">
              <circle
                className="progress-bg"
                cx="50"
                cy="50"
                r="45"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                className="progress-bar"
                cx="50"
                cy="50"
                r="45"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={283}
                strokeDashoffset={283 - (283 * progress) / 100}
              />
            </svg>
            <div className="progress-text-container">
              <span className="progress-percentage">{Math.round(progress)}%</span>
              <span className="progress-label">Done</span>
            </div>
          </div>

          <h2 className="generating-status-title">Generating Questions</h2>
          <p className="generating-status-desc">
            Our AI is analyzing your materials to create high-quality assessment questions.
          </p>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Generating;

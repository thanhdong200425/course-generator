import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Check } from '@gravity-ui/icons';
import { Card } from "@heroui/react";
import { DashboardLayout } from '../../layouts/DashboardLayout';
import axiosInstance from '../../api/axios.instance';
import { API_ENDPOINTS } from '../../api/endpoints';
import '../../styles/pages/generating.css';

type JobStatus = 'PENDING' | 'RUNNING' | 'DONE' | 'FAILED';

interface JobStatusResponse {
  id: string;
  status: JobStatus;
  progress: number;
  result: unknown[] | null;
  error: string | null;
}

const steps = [
  { id: '01', label: 'Config' },
  { id: '02', label: 'Generating' },
  { id: '03', label: 'Review' }
];

const Generating: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');

  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Starting…');
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!jobId) {
      navigate('/upload');
      return;
    }

    const poll = async () => {
      try {
        const data = (await axiosInstance.get(
          API_ENDPOINTS.EXAM_GENERATION.JOB_STATUS(jobId),
        )) as unknown as JobStatusResponse;

        setProgress(data.progress);

        if (data.status === 'DONE') {
          clearInterval(intervalRef.current!);
          setProgress(100);
          setStatusLabel('Done');
          setTimeout(() => navigate('/review', { state: { questions: data.result, ...(location.state as object ?? {}) } }), 500);
        } else if (data.status === 'FAILED') {
          clearInterval(intervalRef.current!);
          setError(data.error ?? 'Generation failed.');
          setStatusLabel('Failed');
        } else if (data.status === 'RUNNING') {
          setStatusLabel('Generating Questions…');
        }
      } catch {
        // swallow transient network errors; keep polling
      }
    };

    intervalRef.current = setInterval(poll, 2000);
    void poll();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [jobId, navigate]);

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
                cx="50" cy="50" r="45"
                strokeWidth="8" fill="transparent"
              />
              <circle
                className={`progress-bar ${error ? 'stroke-red-500' : ''}`}
                cx="50" cy="50" r="45"
                strokeWidth="8" fill="transparent"
                strokeDasharray={283}
                strokeDashoffset={283 - (283 * progress) / 100}
              />
            </svg>
            <div className="progress-text-container">
              <span className="progress-percentage">{Math.round(progress)}%</span>
              <span className="progress-label">Done</span>
            </div>
          </div>

          <h2 className="generating-status-title">
            {error ? 'Generation Failed' : 'Generating Questions'}
          </h2>
          <p className="generating-status-desc">
            {error
              ? error
              : statusLabel === 'Starting…'
              ? 'Our AI is preparing to analyze your materials…'
              : 'Our AI is analyzing your materials to create high-quality assessment questions.'}
          </p>

          {error && (
            <button
              className="mt-4 text-sm text-blue-600 underline"
              onClick={() => navigate('/upload')}
            >
              Go back and try again
            </button>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Generating;

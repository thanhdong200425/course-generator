import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StepIndicator } from '../../components/StepIndicator';
import { getExamWizardSteps } from '../../configs/examWizardSteps';
import { Card } from '../../components/Card';
import type { Exam } from '../../types';

export type ResultsLocationState = {
  exam: Exam;
};

const ResultsPage: React.FC = () => {
  const location = useLocation();
  const state = location.state as ResultsLocationState | null;
  const exam = state?.exam;

  if (!exam) {
    return (
      <DashboardLayout>
        <div id="results-page-wrapper">
          <div className="mb-6 w-full">
            <StepIndicator steps={getExamWizardSteps(3)} />
          </div>
          <p className="text-gray-500 mb-4">
            Không có dữ liệu đề thi. Hãy tạo đề từ trang cấu hình.
          </p>
          <Link
            to="/create-exam"
            className="text-blue-600 font-semibold hover:underline"
          >
            Đi tới tạo đề
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div id="results-page-wrapper">
        <div className="mb-6 w-full">
          <StepIndicator steps={getExamWizardSteps(3)} />
        </div>
        <div id="results-header">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-[0.2em] mb-2 block">Kết quả khởi tạo</span>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-2">{exam.title}</h2>
            <p className="text-gray-500 font-medium">Hoàn tất vào ngày {new Date(exam.createdAt).toLocaleDateString()} • {exam.questionCount} Câu hỏi</p>
          </div>
          <div id="results-actions">
            <button className="h-10 px-6 border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all">Tải xuống PDF</button>
            <button className="h-10 px-6 bg-[#0056D2] text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">Xuất sang LMS</button>
          </div>
        </div>

        <div id="questions-list">
          {exam.questions?.map((q, i) => (
            <Card key={q.id} className="question-card">
              <div className="question-header">
                <span className="question-number">
                  {i + 1}
                </span>
                <div className="question-badges">
                  <span className={`question-badge ${q.difficulty_score > 0.6 ? 'question-difficulty-high' : 'question-difficulty-low'}`}>
                    Độ khó: {q.difficulty_score * 10}
                  </span>
                  <span className="question-badge question-bloom">
                    Bloom Mức {q.bloom_level}
                  </span>
                </div>
              </div>

              <h3 className="question-stem">
                {q.stem}
              </h3>

              <div className="options-grid">
                {q.choices.map((choice, idx) => {
                  const isCorrect = choice === q.answer;
                  const label = String.fromCharCode(65 + idx);
                  return (
                    <div 
                      key={idx}
                      className={`option-item ${isCorrect ? 'option-item-correct' : 'option-item-normal'}`}
                    >
                      <span className={`option-label ${isCorrect ? 'option-label-correct' : 'option-label-normal'}`}>
                        {label}
                      </span>
                      {choice}
                      {isCorrect && <span className="ml-auto">✓</span>}
                    </div>
                  );
                })}
              </div>

              <div className="explanation-box">
                <h4 className="explanation-header">
                  <span className="text-sm">👁️</span> Giải thích
                </h4>
                <p className="text-sm text-gray-600 italic leading-relaxed">{q.explanation || '—'}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ResultsPage;

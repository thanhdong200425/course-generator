import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { examService } from '../../services/exam.service';
import type { CreateExamDTO } from '../../types';

const CreateExamPage = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [availableChapters, setAvailableChapters] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [formData, setFormData] = useState({
    subjectId: '',
    subject: '',
    chapters: [] as string[],
    questionCount: 20,
    difficultyDistribution: {
      easy: 30,
      medium: 50,
      hard: 20
    },
    additionalRequirements: ''
  });

  useEffect(() => {
    // Simulated GET /subjects
    const fetchSubjects = async () => {
      const mockSubjects = [
        { id: '1', name: 'Advanced Physics' },
        { id: '2', name: 'Organic Chemistry' },
        { id: '3', name: 'Calculus II' }
      ];
      setSubjects(mockSubjects);
      if (mockSubjects.length > 0) {
        setFormData(prev => ({ ...prev, subjectId: mockSubjects[0].id, subject: mockSubjects[0].name }));
      }
    };
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (formData.subjectId) {
      // Simulated GET /chapters?subject_id=...
      const mockChapters: Record<string, string[]> = {
        '1': ['Thermodynamics', 'Quantum Mechanics', 'Electromagnetism', 'Optics'],
        '2': ['Alkanes', 'Stereochemistry', 'Reactions', 'Molecular Spectroscopy'],
        '3': ['Integration', 'Sequences', 'Series', 'Vectors']
      };
      setAvailableChapters(mockChapters[formData.subjectId] || []);
      setFormData(prev => ({ ...prev, chapters: [] })); // Reset chapters on subject change
    }
  }, [formData.subjectId]);

  const handleStartGenerating = async () => {
    if (formData.chapters.length === 0) {
      alert('Vui lòng chọn ít nhất một chương');
      return;
    }

    setIsGenerating(true);
    try {
      const { subjectId, ...dto } = formData;
      const exam = await examService.createExam(dto as CreateExamDTO);
      // Simulate network delay for POST /exams
      setTimeout(() => {
        navigate(`/loading?id=${exam.id}`);
      }, 800);
    } catch (err) {
      console.error(err);
      setIsGenerating(false);
    }
  };

  return (
    <DashboardLayout>
      <div id="create-exam-wrapper">
        {/* Progress Header */}
        <div id="create-exam-steps-row">
          <div id="create-exam-steps-line"></div>
          <StepItem number={1} label="Cấu hình" active />
          <StepItem number={2} label="Tạo đề" />
          <StepItem number={3} label="Kiểm tra" />
        </div>

        <div id="create-exam-main-grid">
          {/* Main Form */}
          <Card id="create-exam-form-card">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Thông số đề thi</h2>
            <p className="text-xs text-gray-500 mb-6">Xác định phạm vi chuyên môn cho bài đánh giá do AI tạo ra.</p>

            <div className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Môn học</label>
                <select
                  value={formData.subjectId}
                  onChange={(e) => {
                    const sub = subjects.find(s => s.id === e.target.value);
                    setFormData(prev => ({ ...prev, subjectId: e.target.value, subject: sub?.name || '' }));
                  }}
                  className="w-full h-12 rounded-lg border border-gray-100 bg-gray-50 px-4 focus:ring-1 focus:ring-blue-500 outline-none text-sm font-medium"
                >
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Chương / Chủ đề</label>
                <div className="space-y-3">
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value && !formData.chapters.includes(e.target.value)) {
                        setFormData(prev => ({ ...prev, chapters: [...prev.chapters, e.target.value] }));
                      }
                    }}
                    className="w-full h-12 rounded-lg border border-gray-100 bg-gray-50 px-4 focus:ring-1 focus:ring-blue-500 outline-none text-sm font-medium"
                  >
                    <option value="" disabled>Chọn chương...</option>
                    {availableChapters.filter(c => !formData.chapters.includes(c)).map(chapter => (
                      <option key={chapter} value={chapter}>{chapter}</option>
                    ))}
                  </select>
                  <div id="create-exam-chapters-tags-box">
                    {formData.chapters.length > 0 ? formData.chapters.map(chapter => (
                      <span key={chapter} className="chapter-badge">
                        {chapter}
                        <span
                          onClick={() => setFormData(prev => ({ ...prev, chapters: prev.chapters.filter(c => c !== chapter) }))}
                          className="cursor-pointer opacity-70 hover:opacity-100"
                        >×</span>
                      </span>
                    )) : (
                      <span className="text-xs text-gray-400 italic py-1 px-1">Chưa chọn chương nào...</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Số lượng câu hỏi</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><ListIcon /></span>
                  <input
                    type="number"
                    value={formData.questionCount}
                    onChange={(e) => setFormData(prev => ({ ...prev, questionCount: parseInt(e.target.value) || 0 }))}
                    className="w-full h-12 rounded-lg border border-gray-100 bg-gray-50 pl-10 pr-4 outline-none focus:ring-1 focus:ring-blue-500 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Yêu cầu bổ sung</label>
                <textarea
                  value={formData.additionalRequirements}
                  onChange={(e) => setFormData(prev => ({ ...prev, additionalRequirements: e.target.value }))}
                  placeholder="Ví dụ: Tập trung vào phần bài tập tính toán, sử dụng thuật ngữ chuyên môn..."
                  className="w-full h-20 rounded-lg border border-gray-100 bg-gray-50 p-3 outline-none focus:ring-1 focus:ring-blue-500 text-sm font-medium resize-none shadow-inner"
                />
              </div>
            </div>
          </Card>

          {/* Right Panel / Stats */}
          <div id="create-exam-stats-panel">
            <Card className="p-6">
              <h4 className="flex items-center gap-2 font-bold mb-4 text-[#001D45]">
                <BarChartIcon /> Cấu trúc độ khó
              </h4>
              <div className="space-y-6">
                <DifficultySlider label="Dễ" value={formData.difficultyDistribution.easy} color="#28A745" />
                <DifficultySlider label="Trung bình" value={formData.difficultyDistribution.medium} color="#F59E0B" />
                <DifficultySlider label="Khó" value={formData.difficultyDistribution.hard} color="#DC3545" />
              </div>

              <div className="mt-8 p-4 bg-orange-50/50 rounded-xl flex gap-3 border border-orange-100/50">
                <div className="w-1.5 bg-orange-200 rounded-full"></div>
                <div>
                  <h5 className="text-xs font-bold text-orange-900 uppercase mb-1">Gợi ý từ AI</h5>
                  <p className="text-[11px] text-orange-800 italic leading-relaxed">Tỉ lệ 30/50/20 là tỉ lệ chuẩn cho các bài kiểm tra giữa kỳ.</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-blue-50/30 border-blue-100">
              <h4 className="font-bold text-[#001D45] mb-2 text-sm">Bạn đã sẵn sàng?</h4>
              <p className="text-[11px] text-gray-500 mb-6 leading-relaxed">Hệ thống AI sẽ tạo danh sách câu hỏi duy nhất dựa trên các thông số bạn cung cấp.</p>

              <Button
                onClick={handleStartGenerating}
                disabled={isGenerating}
                className="w-full gap-2 shadow-lg shadow-blue-200"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Đang khởi tạo AI...
                  </span>
                ) : (
                  <>⚡ Bắt đầu tạo đề</>
                )}
              </Button>
              <p className="text-[10px] text-gray-400 font-bold uppercase text-center mt-4">Thời gian dự kiến: 45 giây</p>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const StepItem = ({ number, label, active = false }: { number: number, label: string, active?: boolean }) => (
  <div className="flex flex-col items-center gap-3">
    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-sm ${active ? 'bg-[#0056D2] text-white ring-4 ring-blue-50' : 'bg-white text-gray-400 border border-gray-100'}`}>
      {active ? <SparkleIcon /> : number}
    </div>
    <span className={`text-[10px] font-bold uppercase tracking-widest ${active ? 'text-[#0056D2]' : 'text-gray-400'}`}>{label}</span>
  </div>
);

const DifficultySlider = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center text-xs font-bold tracking-wider">
      <span className="text-gray-900">{label}</span>
      <span style={{ color }}>{value}%</span>
    </div>
    <div className="h-2 w-full bg-gray-100 rounded-full relative">
      <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }}></div>
      <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-blue-600 rounded-full shadow-md" style={{ left: `calc(${value}% - 8px)` }}></div>
    </div>
  </div>
);

// Icons
const SparkleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z"></path>
  </svg>
);

const ListIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="8" y1="6" x2="21" y2="6"></line>
    <line x1="8" y1="12" x2="21" y2="12"></line>
    <line x1="8" y1="18" x2="21" y2="18"></line>
    <line x1="3" y1="6" x2="3.01" y2="6"></line>
    <line x1="3" y1="12" x2="3.01" y2="12"></line>
    <line x1="3" y1="18" x2="3.01" y2="18"></line>
  </svg>
);

const BarChartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="20" x2="18" y2="10"></line>
    <line x1="12" y1="20" x2="12" y2="4"></line>
    <line x1="6" y1="20" x2="6" y2="14"></line>
  </svg>
);

export default CreateExamPage;

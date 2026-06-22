import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { StepIndicator } from "../../components/StepIndicator";
import { getExamWizardSteps } from "../../configs/examWizardSteps";
import { Card } from "@heroui/react";
import { Database, Sparkles, Shield, Trophy, CheckCircle } from "lucide-react";
import type { GeneratedExam } from "../../types";

const LoadingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const examId = searchParams.get("id");
  const [exam, setExam] = useState<GeneratedExam | null>(null);
  const [logs, setLogs] = useState<
    { time: string; status: "SUCCESS" | "INFO"; message: string }[]
  >([]);

  useEffect(() => {
    if (!examId) return;

    const addLog = (status: "SUCCESS" | "INFO", message: string) => {
      const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
      setLogs((prev) => [...prev, { time, status, message }]);
    };

    /** Demo-only: local progress simulation (no backend poll). */
    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      if (progress === 20)
        addLog(
          "SUCCESS",
          "Truy xuất cơ sở dữ liệu vector: tìm thấy 142 mục ngữ cảnh sư phạm.",
        );
      if (progress === 40)
        addLog(
          "SUCCESS",
          'Ánh xạ chủ đề: "Động lực học", "Hiệu ứng đường hầm lượng tử" đã được xác minh.',
        );
      if (progress === 60)
        addLog("INFO", "Xây dựng các mô hình phương án nhiễu trắc nghiệm...");
      if (progress === 80)
        addLog(
          "INFO",
          "Tổng hợp câu hỏi 4: Độ phức tạp cao, Thang đo Bloom Cấp độ 5.",
        );
      if (progress >= 100) {
        addLog("SUCCESS", "Hoàn tất tạo đề thi. Sẵn sàng để xem lại.");
        clearInterval(interval);
        setExam((e) =>
          e ? { ...e, progress: 100, status: "ready" as const } : e,
        );
        setTimeout(() => navigate("/"), 1500);
      } else {
        setExam((e) =>
          e ? { ...e, progress, status: "generating" as const } : e,
        );
      }
    }, 2000);

    setExam({
      id: examId,
      title: "Đề đang tạo",
      subject: "",
      subjectId: "",
      chapters: [],
      chapterId: "",
      questionCount: 0,
      status: "generating",
      createdAt: new Date().toISOString(),
      progress: 0,
    });

    return () => clearInterval(interval);
  }, [examId, navigate]);

  const steps = [
    { label: "Truy xuất", desc: "Thu thập dữ liệu" },
    { label: "Khởi tạo", desc: "Soạn thảo câu hỏi" },
    { label: "Xác thực", desc: "Kiểm tra logic" },
    { label: "Xếp hạng", desc: "Cân bằng độ khó" },
    { label: "Hoàn thiện", desc: "Định dạng & Xuất bản" },
  ];

  const currentStep = Math.floor((exam?.progress || 0) / 20);

  return (
    <DashboardLayout>
      <div id="loading-page-wrapper">
        <div className="mb-6 w-full">
          <StepIndicator steps={getExamWizardSteps(2)} />
        </div>
        <span className="bg-blue-50 text-primary text-[10px] font-bold uppercase px-3 py-1 rounded-full mb-6 inline-block tracking-widest border border-blue-100">
          ● AI ĐANG HOẠT ĐỘNG
        </span>
        <h2 className="text-4xl font-extrabold text-[#001D45] mb-4">
          Đang Tổng Hợp Nội Dung Học Thuật
        </h2>
        <p className="text-gray-500 max-w-2xl mx-auto mb-16 leading-relaxed">
          Học giả Kỹ thuật số của chúng tôi đang đối chiếu các tiêu chuẩn chương
          trình học toàn cầu và các mô hình sư phạm để xây dựng đề thi tùy chỉnh
          cho bạn.
        </p>

        {/* Pipeline Visualization */}
        <div id="loading-pipeline-row">
          <div id="loading-pipeline-track"></div>
          <div
            id="loading-pipeline-progress"
            style={{ width: `${exam?.progress || 0}%` }}
          ></div>

          {steps.map((step, idx) => {
            const status =
              idx < currentStep
                ? "HOÀN THÀNH"
                : idx === currentStep
                  ? "ĐANG CHẠY"
                  : "ĐANG CHỜ";
            return (
              <div key={idx} className="flex flex-col items-center gap-4 w-32">
                <div
                  className={`
                  w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-sm
                  ${status === "HOÀN THÀNH" ? "bg-primary text-white" : status === "ĐANG CHẠY" ? "bg-white border-2 border-primary text-primary ring-8 ring-blue-50" : "bg-white border border-gray-100 text-gray-300"}
                `}
                >
                  {idx === 0 && <Database size={24} />}
                  {idx === 1 && <Sparkles size={24} />}
                  {idx === 2 && <Shield size={24} />}
                  {idx === 3 && <Trophy size={24} />}
                  {idx === 4 && <CheckCircle size={24} />}
                </div>
                <div>
                  <h4
                    className={`text-sm font-bold uppercase tracking-tight ${status === "ĐANG CHỜ" ? "text-gray-300" : "text-[#001D45]"}`}
                  >
                    {step.label}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium mb-2">
                    {step.desc}
                  </p>
                  <span
                    className={`text-[9px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded border ${status === "HOÀN THÀNH" ? "bg-green-50 text-green-600 border-green-100" : status === "ĐANG CHẠY" ? "text-primary border-blue-100 animate-pulse" : "text-gray-200 border-gray-100"}`}
                  >
                    {status === "ĐANG CHẠY" ? (
                      <span className="flex items-center gap-1">
                        <span className="animate-spin truncate h-2 w-2 rounded-full border border-blue-600 border-t-transparent inline-block"></span>{" "}
                        {status}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        {status === "HOÀN THÀNH" && "✓"} {status}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div id="loading-main-content">
          {/* Operations Log */}
          <Card id="loading-ops-log-card">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-white font-bold uppercase text-[10px] tracking-[0.2em]">
                Nhật ký hoạt động AI
              </h4>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-400/50"></div>
              </div>
            </div>
            <div className="font-mono text-[11px] space-y-3 h-[200px] overflow-y-auto custom-scrollbar">
              {logs.map((log, i) => (
                <div key={i} className="flex gap-4">
                  <span className="text-white/30 shrink-0">{log.time}</span>
                  <span
                    className={
                      log.status === "SUCCESS"
                        ? "text-green-400/80 font-bold"
                        : "text-blue-400/80 font-bold"
                    }
                  >
                    {log.status === "SUCCESS" ? "THÀNH CÔNG" : "THÔNG TIN"}
                  </span>
                  <span className="text-white/80">{log.message}</span>
                </div>
              ))}
              <div className="flex gap-4">
                <span className="text-white/20">--:--:--</span>
                <span className="text-white/20 font-bold italic anim-pulse">
                  CHỜ
                </span>
                <span className="text-white/40 italic">
                  Đang chờ chuỗi xác thực cho đề thi Vật lý...
                </span>
              </div>
            </div>
          </Card>

          {/* Scholar Insight */}
          <Card id="loading-insight-card">
            <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-6 uppercase text-xs tracking-wider">
              <span className="text-orange-600">💡</span> Góc nhìn học giả
            </h4>
            <div className="space-y-6">
              <p className="text-sm text-gray-600 leading-relaxed">
                AI của chúng tôi hiện đang ưu tiên{" "}
                <span className="text-gray-900 font-bold italic">
                  đan xen các khái niệm
                </span>
                . Kỹ thuật này đảm bảo rằng các câu hỏi yêu cầu sinh viên tổng
                hợp nhiều nguyên tắc, tăng giá trị của bài thi cho việc đánh
                giá.
              </p>

              <div className="pt-6 border-t border-gray-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Nhiệt độ hệ thống
                  </span>
                  <span className="text-[10px] font-bold text-gray-900 uppercase">
                    Tối ưu
                  </span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-600 w-[60%] rounded-full"></div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="mt-16 flex flex-col items-center gap-4">
          <button className="h-10 px-6 border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors">
            Tạm dừng tạo đề
          </button>
          <p className="text-[10px] text-gray-400 font-medium italic">
            Thường mất khoảng 45 giây. Đừng đóng tab này.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LoadingPage;

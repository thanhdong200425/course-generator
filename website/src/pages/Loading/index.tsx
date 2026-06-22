import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { StepIndicator } from "../../components/StepIndicator";
import { getExamWizardSteps } from "../../configs/examWizardSteps";
import { Card } from "@heroui/react";
import { Database, Sparkles, Shield, Trophy, CheckCircle } from "lucide-react";
import type { GeneratedExam } from "../../types";

const LoadingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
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
        addLog("SUCCESS", t("loading.logs.retrievedChunks", { count: 142 }));
      if (progress === 40)
        addLog("SUCCESS", t("loading.logs.topicsVerified"));
      if (progress === 60) addLog("INFO", t("loading.logs.buildingDistractors"));
      if (progress === 80) addLog("INFO", t("loading.logs.synthesizingQuestion"));
      if (progress >= 100) {
        addLog("SUCCESS", t("loading.logs.completed"));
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
      title: t("loading.exam.placeholderTitle"),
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
  }, [examId, navigate, t]);

  const steps = [
    { label: t("loading.steps.retrieve.label"), desc: t("loading.steps.retrieve.desc") },
    { label: t("loading.steps.initialize.label"), desc: t("loading.steps.initialize.desc") },
    { label: t("loading.steps.validate.label"), desc: t("loading.steps.validate.desc") },
    { label: t("loading.steps.rank.label"), desc: t("loading.steps.rank.desc") },
    { label: t("loading.steps.finalize.label"), desc: t("loading.steps.finalize.desc") },
  ];

  const currentStep = Math.floor((exam?.progress || 0) / 20);

  return (
    <DashboardLayout>
      <div id="loading-page-wrapper">
        <div className="mb-6 w-full">
          <StepIndicator steps={getExamWizardSteps(2, t)} />
        </div>
        <span className="bg-blue-50 text-primary text-[10px] font-bold uppercase px-3 py-1 rounded-full mb-6 inline-block tracking-widest border border-blue-100">
          ● {t("loading.badge")}
        </span>
        <h2 className="text-4xl font-extrabold text-[#001D45] mb-4">
          {t("loading.heading")}
        </h2>
        <p className="text-gray-500 max-w-2xl mx-auto mb-16 leading-relaxed">
          {t("loading.subheading")}
        </p>

        {/* Pipeline Visualization */}
        <div id="loading-pipeline-row">
          <div id="loading-pipeline-track"></div>
          <div
            id="loading-pipeline-progress"
            style={{ width: `${exam?.progress || 0}%` }}
          ></div>

          {steps.map((step, idx) => {
            const status: "done" | "running" | "waiting" =
              idx < currentStep
                ? "done"
                : idx === currentStep
                  ? "running"
                  : "waiting";
            return (
              <div key={idx} className="flex flex-col items-center gap-4 w-32">
                <div
                  className={`
                  w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-sm
                  ${status === "done" ? "bg-primary text-white" : status === "running" ? "bg-white border-2 border-primary text-primary ring-8 ring-blue-50" : "bg-white border border-gray-100 text-gray-300"}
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
                    className={`text-sm font-bold uppercase tracking-tight ${status === "waiting" ? "text-gray-300" : "text-[#001D45]"}`}
                  >
                    {step.label}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium mb-2">
                    {step.desc}
                  </p>
                  <span
                    className={`text-[9px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded border ${status === "done" ? "bg-green-50 text-green-600 border-green-100" : status === "running" ? "text-primary border-blue-100 animate-pulse" : "text-gray-200 border-gray-100"}`}
                  >
                    {status === "running" ? (
                      <span className="flex items-center gap-1">
                        <span className="animate-spin truncate h-2 w-2 rounded-full border border-blue-600 border-t-transparent inline-block"></span>{" "}
                        {t("loading.status.running")}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        {status === "done" && "✓"}{" "}
                        {status === "done"
                          ? t("loading.status.done")
                          : t("loading.status.waiting")}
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
                {t("loading.opsLog.title")}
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
                    {log.status === "SUCCESS"
                      ? t("loading.status.success")
                      : t("loading.status.info")}
                  </span>
                  <span className="text-white/80">{log.message}</span>
                </div>
              ))}
              <div className="flex gap-4">
                <span className="text-white/20">--:--:--</span>
                <span className="text-white/20 font-bold italic anim-pulse">
                  {t("loading.status.pending")}
                </span>
                <span className="text-white/40 italic">
                  {t("loading.opsLog.pendingMessage")}
                </span>
              </div>
            </div>
          </Card>

          {/* Scholar Insight */}
          <Card id="loading-insight-card">
            <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-6 uppercase text-xs tracking-wider">
              <span className="text-orange-600">💡</span>{" "}
              {t("loading.insight.title")}
            </h4>
            <div className="space-y-6">
              <p className="text-sm text-gray-600 leading-relaxed">
                {t("loading.insight.bodyPrefix")}{" "}
                <span className="text-gray-900 font-bold italic">
                  {t("loading.insight.emphasis")}
                </span>
                {t("loading.insight.bodySuffix")}
              </p>

              <div className="pt-6 border-t border-gray-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    {t("loading.insight.systemTemperature")}
                  </span>
                  <span className="text-[10px] font-bold text-gray-900 uppercase">
                    {t("loading.insight.optimal")}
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
            {t("loading.pauseButton")}
          </button>
          <p className="text-[10px] text-gray-400 font-medium italic">
            {t("loading.footerNote", { seconds: 45 })}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LoadingPage;

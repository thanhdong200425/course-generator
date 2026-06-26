import { useMemo, useState } from "react";
import AdminSidebar from "@/pages/AdminUsers/components/AdminSidebar";
import MetricCard from "./components/MetricCard";
import DAUChart from "./components/DAUChart";
import ExamStatCard from "./components/ExamStatCard";
import {
  useAdminAnalyticsOverviewQuery,
  useAdminDauChartQuery,
} from "@/services/admin-analytics.service";
import MonthPicker, { type MonthValue } from "./components/MonthPicker";
import { useTranslation } from "react-i18next";

function currentMonthValue(): MonthValue {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export default function AdminAnalytics() {
  const { t } = useTranslation();
  const [selectedMonth, setSelectedMonth] =
    useState<MonthValue>(currentMonthValue);

  const { data: overview, isLoading: overviewLoading } =
    useAdminAnalyticsOverviewQuery(selectedMonth);
  const { data: dauChart, isLoading: dauLoading } =
    useAdminDauChartQuery(selectedMonth);

  const monthNames = t("adminAnalytics.monthPicker.months", {
    returnObjects: true,
  }) as string[];
  const selectedMonthLabel = monthNames[selectedMonth.month - 1];

  const totalUsers = overview?.totalUsers ?? 0;
  const teachers = overview?.teachers ?? 0;
  const students = overview?.students ?? 0;
  const dau = overview?.dau ?? 0;
  const stuPct = totalUsers > 0 ? Math.round((students / totalUsers) * 100) : 0;
  const teaPct = 100 - stuPct;

  const chartData = useMemo(
    () =>
      (dauChart?.data ?? []).map((p) => {
        const [y, m, d] = p.date.split("-").map(Number);
        return { date: new Date(y, m - 1, d), value: p.value };
      }),
    [dauChart?.data],
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F2F3F5]">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="p-9 flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-['Work_Sans'] font-bold text-2xl tracking-[-0.5px] text-[#111218] mb-[3px]">
                {t("adminAnalytics.title")}
              </h1>
              <p className="text-[13px] text-[#8A8D96]">
                {t("adminAnalytics.subtitle")}
              </p>
            </div>
            <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />
          </div>

          {/* Metric cards */}
          <div
            className={`grid grid-cols-4 gap-4 transition-opacity${overviewLoading ? " opacity-60 pointer-events-none" : ""}`}
          >
            {/* Total Registered */}
            <MetricCard
              label={t("adminAnalytics.metrics.totalRegistered")}
              value={totalUsers}
              iconBg="bg-[rgba(4,133,247,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="5.8"
                    cy="5"
                    r="2.4"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M1 14c0-2.6 2.2-4.6 4.8-4.6S10.6 11.4 10.6 14"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="11.5"
                    cy="5"
                    r="1.9"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M11 10.5a4.1 4.1 0 0 1 3 3.7"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              }
              footer={
                <div className="flex flex-col gap-2">
                  <div className="flex h-1 rounded overflow-hidden gap-px">
                    <div
                      style={{
                        width: `${stuPct}%`,
                        background: "#0485F7",
                        borderRadius: "4px 0 0 4px",
                      }}
                    />
                    <div
                      style={{
                        width: `${teaPct}%`,
                        background: "#8B5CF6",
                        borderRadius: "0 4px 4px 0",
                      }}
                    />
                  </div>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-[5px] text-[11.5px] text-[#8A8D96]">
                      <span className="w-[7px] h-[7px] rounded-full bg-[#0485F7] shrink-0" />
                      {t("adminAnalytics.metrics.studentsCount", {
                        count: students,
                      })}
                    </div>
                    <div className="flex items-center gap-[5px] text-[11.5px] text-[#8A8D96]">
                      <span className="w-[7px] h-[7px] rounded-full bg-[#8B5CF6] shrink-0" />
                      {t("adminAnalytics.metrics.teachersCount", {
                        count: teachers,
                      })}
                    </div>
                  </div>
                </div>
              }
            />

            {/* Teachers */}
            <MetricCard
              label={t("adminAnalytics.metrics.teachers")}
              value={teachers}
              iconBg="bg-[rgba(139,92,246,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect
                    x="1.5"
                    y="2"
                    width="13"
                    height="8.5"
                    rx="2"
                    stroke="#8B5CF6"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M5 14h6M8 10.5V14"
                    stroke="#8B5CF6"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              }
              footer={
                <>
                  {t("adminAnalytics.metrics.percentOfAllUsers", {
                    pct: teaPct,
                  })}
                </>
              }
            />

            {/* Students */}
            <MetricCard
              label={t("adminAnalytics.metrics.students")}
              value={students}
              iconBg="bg-[rgba(0,188,125,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 2L1.5 5.5 8 9l6.5-3.5L8 2z"
                    stroke="#00BC7D"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M1.5 9l6.5 3.5L14.5 9"
                    stroke="#00BC7D"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
              footer={
                <>
                  {t("adminAnalytics.metrics.percentOfAllUsers", {
                    pct: stuPct,
                  })}
                </>
              }
            />

            {/* Average DAU */}
            <MetricCard
              label={t("adminAnalytics.metrics.avgDailyActive")}
              value={dau}
              iconBg="bg-[rgba(245,158,11,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="8"
                    cy="8"
                    r="2.8"
                    stroke="#F59E0B"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M8 1.5v1.3M8 13.2v1.3M1.5 8h1.3M13.2 8h1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M11.7 4.3l.9-.9M3.4 12.6l.9-.9"
                    stroke="#F59E0B"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              }
              footer={
                <>
                  {t("adminAnalytics.metrics.avgLoginRate", {
                    pct:
                      totalUsers > 0
                        ? ((dau / totalUsers) * 100).toFixed(1)
                        : "0.0",
                  })}
                </>
              }
            />
          </div>

          {/* DAU Chart */}
          <DAUChart data={chartData} isLoading={dauLoading} />

          {/* Exams Generated */}
          <div>
            <div className="mb-[14px]">
              <span className="text-[11px] font-semibold tracking-[0.6px] uppercase text-[#8A8D96]">
                {t("adminAnalytics.examsGenerated.title")}
              </span>
            </div>
            <div
              className={`grid grid-cols-3 gap-4 transition-opacity${overviewLoading ? " opacity-60 pointer-events-none" : ""}`}
            >
              <ExamStatCard
                period={t("adminAnalytics.examsGenerated.inMonth", {
                  month: selectedMonthLabel,
                })}
                subtitle={t("adminAnalytics.examsGenerated.examsCreated")}
                value={overview?.examCount ?? 0}
                iconBg="bg-[rgba(4,133,247,0.08)]"
                icon={
                  <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
                    <rect
                      x="2.5"
                      y="2.5"
                      width="14"
                      height="14"
                      rx="3"
                      stroke="#0485F7"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M6 7.5h7M6 10.5h4.5"
                      stroke="#0485F7"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                }
              />

              <ExamStatCard
                period={t("adminAnalytics.examsGenerated.sessionsHosted")}
                subtitle={t("adminAnalytics.examsGenerated.sessionsHostedSubtitle")}
                value={overview?.sessionCount ?? 0}
                iconBg="bg-[rgba(139,92,246,0.08)]"
                icon={
                  <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
                    <rect
                      x="2"
                      y="3.5"
                      width="15"
                      height="12.5"
                      rx="2.5"
                      stroke="#8B5CF6"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M6.5 2v3M12.5 2v3M2 7.5h15"
                      stroke="#8B5CF6"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                }
              />

              <ExamStatCard
                period={t("adminAnalytics.examsGenerated.submissions")}
                subtitle={t("adminAnalytics.examsGenerated.submissionsSubtitle")}
                value={overview?.submissionCount ?? 0}
                iconBg="bg-[rgba(0,188,125,0.08)]"
                icon={
                  <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
                    <circle
                      cx="9.5"
                      cy="6"
                      r="2.8"
                      stroke="#00BC7D"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M4 16c0-2.8 2.5-5 5.5-5s5.5 2.2 5.5 5"
                      stroke="#00BC7D"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                }
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

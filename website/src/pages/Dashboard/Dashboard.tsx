import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { Skeleton } from "@heroui/react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { StatTile } from "../../components/dashboard/StatTile";
import { ActivityChart } from "../../components/dashboard/ActivityChart";
import { SubjectBreakdown } from "../../components/dashboard/SubjectBreakdown";
import { RecentExamsCard } from "../../components/dashboard/RecentExamsCard";
import { useTeacherDashboardQuery } from "../../services/teacher-dashboard.service";
import type { TeacherDashboardRecentExam } from "../../types/dtos/teacher-dashboard.dto";
import { IconPlus } from "@heroui/react";

const TemplateIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <rect
      x="2"
      y="2"
      width="10"
      height="10"
      rx="1.5"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <path
      d="M5 7h4M5 5h4M5 9h2.5"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function pickHighlightExams(
  exams: TeacherDashboardRecentExam[],
): TeacherDashboardRecentExam[] {
  const generating = exams.find((e) => e.status === "generating");
  const mostAssigned = [...exams].sort((a, b) => b.assigned - a.assigned)[0];
  const recent = exams.find((e) => e !== generating && e !== mostAssigned);
  return [generating, mostAssigned, recent]
    .filter((e): e is TeacherDashboardRecentExam => e != null)
    .slice(0, 3);
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
      <div className="grid grid-cols-[2fr_1fr] gap-6">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useTeacherDashboardQuery();

  const highlightExams = useMemo(
    () => pickHighlightExams(data?.recentExams ?? []),
    [data?.recentExams],
  );

  const firstName = data?.teacherName?.split(" ")[0] ?? "Instructor";

  return (
    <DashboardLayout>
      {isLoading ? (
        <DashboardSkeleton />
      ) : isError || !data ? (
        <div className="text-center py-16 text-red-500 text-sm">
          Could not load dashboard. Please try again later.
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-6 pb-12"
        >
          <motion.section
            variants={itemVariants}
            className="relative bg-linear-to-br from-blue-50/60 to-white border border-gray-100 rounded-2xl p-8 grid grid-cols-[1fr_auto] gap-8 items-center overflow-hidden"
          >
            <div className="absolute w-72 h-72 right-[-100px] top-[-120px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.07)_0%,transparent_70%)] pointer-events-none" />

            <div>
              <p className="text-xs font-medium tracking-wide uppercase text-blue-700 mb-2">
                Teacher dashboard
              </p>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2 leading-tight">
                Welcome back, {firstName}
              </h1>
              <p className="text-sm text-gray-500 max-w-lg">
                Here&apos;s how your classes are doing today. Keep your students moving
                forward.
              </p>
              <div className="flex gap-2.5 mt-5">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 h-9 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 transition-colors active:scale-[0.98]"
                  onClick={() => navigate("/upload-hub")}
                >
                  <IconPlus width={14} height={14} />
                  Create new exam
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 h-9 px-4 py-2 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98]"
                >
                  <TemplateIcon />
                  Use a template
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 min-w-[220px]">
              <div className="flex gap-2.5">
                <div className="flex-1 bg-white border border-gray-100 rounded-xl p-3">
                  <p className="text-[11px] text-gray-400">Pending review</p>
                  <p className="font-semibold text-base text-gray-900 mt-1">
                    {data.hero.pendingReviewCount} session
                    {data.hero.pendingReviewCount !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex-1 bg-white border border-gray-100 rounded-xl p-3">
                  <p className="text-[11px] text-gray-400">Active students</p>
                  <p className="font-semibold text-base text-gray-900 mt-1">
                    {data.hero.activeStudentCount}
                  </p>
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="grid grid-cols-4 gap-4"
          >
            {data.stats.map((stat) => (
              <StatTile key={stat.label} {...stat} />
            ))}
          </motion.section>

          <motion.section variants={itemVariants}>
            <ActivityChart data={data.activity} />
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="grid grid-cols-[2fr_1fr] gap-6"
          >
            {highlightExams.length > 0 ? (
              <RecentExamsCard
                exams={highlightExams}
                onViewAll={() => navigate("/generated-exams")}
              />
            ) : (
              <div className="bg-white border border-gray-100 rounded-xl p-8 text-center text-sm text-gray-400">
                No exams yet. Create your first exam to see activity here.
              </div>
            )}
            {data.subjects.length > 0 ? (
              <SubjectBreakdown subjects={data.subjects} />
            ) : (
              <div className="bg-white border border-gray-100 rounded-xl p-8 text-center text-sm text-gray-400">
                No subjects yet.
              </div>
            )}
          </motion.section>
        </motion.div>
      )}
    </DashboardLayout>
  );
};

export default Dashboard;

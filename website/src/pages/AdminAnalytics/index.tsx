import { DatePicker, Calendar } from '@heroui/react';
import { CalendarDate } from '@internationalized/date';
import { useState, useRef } from 'react';
import AdminSidebar from '@/pages/AdminUsers/components/AdminSidebar';
import MetricCard from './components/MetricCard';
import DAUChart from './components/DAUChart';
import ExamStatCard from './components/ExamStatCard';
import { PLATFORM_METRICS, EXAM_STATS } from './mock';

function AdminDatePicker() {
  const [date, setDate] = useState(new CalendarDate(2026, 6, 4));
  const triggerRef = useRef<HTMLButtonElement>(null);

  function fmt(d: CalendarDate) {
    return `${String(d.month).padStart(2, '0')}/${String(d.day).padStart(2, '0')}/${d.year}`;
  }

  return (
    <DatePicker
      value={date}
      onChange={(val) => { if (val) setDate(val as CalendarDate); }}
    >
      <DatePicker.Trigger
        ref={triggerRef}
        className="flex items-center gap-1.75 text-[12.5px] font-medium text-[#8A8D96] bg-white border border-[#E4E5E9] px-3.5 py-1.75 rounded-[9px] shadow-[0_1px_3px_rgba(0,0,0,0.03)] cursor-pointer transition-[border-color,box-shadow] hover:border-[#0485F7] hover:shadow-[0_0_0_3px_rgba(4,133,247,0.08)] hover:text-[#5C5E64]"
      >
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect x="1" y="2" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.3" />
          <path d="M4 1v2M9 1v2M1 5.5h11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        {fmt(date)}
      </DatePicker.Trigger>
      <DatePicker.Popover placement="bottom end" triggerRef={triggerRef}>
        <Calendar>
          <Calendar.Header>
            <Calendar.NavButton slot="previous">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 3L5 7l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Calendar.NavButton>
            <Calendar.Heading />
            <Calendar.NavButton slot="next">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Calendar.NavButton>
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(d) => (
                <Calendar.Cell date={d}>
                  {({ formattedDate }) => (
                    <>
                      {formattedDate}
                    </>
                  )}
                </Calendar.Cell>
              )}
            </Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}

const { totalUsers, teachers, students, dau } = PLATFORM_METRICS;
const stuPct = Math.round((students / totalUsers) * 100);
const teaPct = 100 - stuPct;

export default function AdminAnalytics() {
  return (
    <div className="flex h-screen overflow-hidden bg-[#F2F3F5]">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="p-9 flex flex-col gap-6">

          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-['Work_Sans'] font-bold text-2xl tracking-[-0.5px] text-[#111218] mb-[3px]">
                Platform Analytics
              </h1>
              <p className="text-[13px] text-[#8A8D96]">
                Bird's-eye view of how the platform is being used daily
              </p>
            </div>
            <AdminDatePicker />
          </div>

          {/* Metric cards */}
          <div className="grid grid-cols-4 gap-4">

            {/* Total Registered */}
            <MetricCard
              label="Total Registered"
              value={totalUsers}
              iconBg="bg-[rgba(4,133,247,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="5.8" cy="5" r="2.4" stroke="#0485F7" strokeWidth="1.3" />
                  <path d="M1 14c0-2.6 2.2-4.6 4.8-4.6S10.6 11.4 10.6 14" stroke="#0485F7" strokeWidth="1.3" strokeLinecap="round" />
                  <circle cx="11.5" cy="5" r="1.9" stroke="#0485F7" strokeWidth="1.3" />
                  <path d="M11 10.5a4.1 4.1 0 0 1 3 3.7" stroke="#0485F7" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              }
              footer={
                <div className="flex flex-col gap-2">
                  <div className="flex h-1 rounded overflow-hidden gap-px">
                    <div style={{ width: `${stuPct}%`, background: '#0485F7', borderRadius: '4px 0 0 4px' }} />
                    <div style={{ width: `${teaPct}%`, background: '#8B5CF6', borderRadius: '0 4px 4px 0' }} />
                  </div>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-[5px] text-[11.5px] text-[#8A8D96]">
                      <span className="w-[7px] h-[7px] rounded-full bg-[#0485F7] shrink-0" />
                      {students.toLocaleString()} students
                    </div>
                    <div className="flex items-center gap-[5px] text-[11.5px] text-[#8A8D96]">
                      <span className="w-[7px] h-[7px] rounded-full bg-[#8B5CF6] shrink-0" />
                      {teachers} teachers
                    </div>
                  </div>
                </div>
              }
            />

            {/* Teachers */}
            <MetricCard
              label="Teachers"
              value={teachers}
              iconBg="bg-[rgba(139,92,246,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="1.5" y="2" width="13" height="8.5" rx="2" stroke="#8B5CF6" strokeWidth="1.3" />
                  <path d="M5 14h6M8 10.5V14" stroke="#8B5CF6" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              }
              footer={<>{teaPct}% of all users</>}
            />

            {/* Students */}
            <MetricCard
              label="Students"
              value={students}
              iconBg="bg-[rgba(0,188,125,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 2L1.5 5.5 8 9l6.5-3.5L8 2z" stroke="#00BC7D" strokeWidth="1.3" strokeLinejoin="round" />
                  <path d="M1.5 9l6.5 3.5L14.5 9" stroke="#00BC7D" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              footer={<>{stuPct}% of all users</>}
            />

            {/* DAU */}
            <MetricCard
              label="Active Today (DAU)"
              value={dau}
              iconBg="bg-[rgba(245,158,11,0.08)]"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="2.8" stroke="#F59E0B" strokeWidth="1.3" />
                  <path d="M8 1.5v1.3M8 13.2v1.3M1.5 8h1.3M13.2 8h1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M11.7 4.3l.9-.9M3.4 12.6l.9-.9" stroke="#F59E0B" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              }
              footer={<>{((dau / totalUsers) * 100).toFixed(1)}% login rate today</>}
            />
          </div>

          {/* DAU Chart */}
          <DAUChart />

          {/* Exams Generated */}
          <div>
            <div className="mb-[14px]">
              <span className="text-[11px] font-semibold tracking-[0.6px] uppercase text-[#8A8D96]">
                Exams Generated
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">

              <ExamStatCard
                period="Today"
                value={EXAM_STATS.today}
                iconBg="bg-[rgba(4,133,247,0.08)]"
                icon={
                  <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
                    <rect x="2.5" y="2.5" width="14" height="14" rx="3" stroke="#0485F7" strokeWidth="1.4" />
                    <path d="M6 7.5h7M6 10.5h4.5" stroke="#0485F7" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                }
              />

              <ExamStatCard
                period="This Week"
                value={EXAM_STATS.thisWeek}
                iconBg="bg-[rgba(139,92,246,0.08)]"
                icon={
                  <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
                    <rect x="2" y="3.5" width="15" height="12.5" rx="2.5" stroke="#8B5CF6" strokeWidth="1.4" />
                    <path d="M6.5 2v3M12.5 2v3M2 7.5h15" stroke="#8B5CF6" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                }
              />

              <ExamStatCard
                period="This Month"
                value={EXAM_STATS.thisMonth}
                iconBg="bg-[rgba(0,188,125,0.08)]"
                icon={
                  <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
                    <path d="M3 15l4-5.5 3.5 3.5 3-4.5 3.5 3" stroke="#00BC7D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <rect x="2" y="2" width="15" height="15" rx="3" stroke="#00BC7D" strokeWidth="1.4" />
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

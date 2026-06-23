import React from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, Skeleton, Table } from "@heroui/react";
import { useAnalyticsOverviewQuery } from "../../services/exam-analytics.service";
import { thumbColorFromName } from "../../helpers/thumb";
import { formatScore, scoreBg, scoreColor, subjectLabel } from "./utils/score.utils";
import { StatCard } from "./components/StatCard";

interface Props {
  onSelectSession: (sessionId: string) => void;
}

export const ResultsOverview: React.FC<Props> = ({ onSelectSession }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError, error } = useAnalyticsOverviewQuery();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <Skeleton className="h-8 w-48 rounded" />
          <Skeleton className="h-4 w-72 rounded mt-2" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col gap-4 py-12 text-center">
        <p className="text-sm text-gray-500">
          {isError
            ? t("teacherAnalytics.loadError", {
                message: error?.message ?? t("teacherAnalytics.unknownError"),
              })
            : t("teacherAnalytics.noData")}
        </p>
      </div>
    );
  }

  const { sessions, totals } = data;
  const avgDisplay =
    totals.avgScore != null ? formatScore(totals.avgScore) : "—";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          {t("teacherAnalytics.title")}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {t("teacherAnalytics.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label={t("teacherAnalytics.stats.totalSubmissions")}
          value={totals.submittedCount}
          sub={t("teacherAnalytics.stats.started", { count: totals.startedCount })}
          color="#0056D2"
        />
        <StatCard
          label={t("teacherAnalytics.stats.avgScore")}
          value={avgDisplay}
          sub={t("teacherAnalytics.stats.avgScoreSub")}
          color={totals.avgScore != null ? scoreColor(totals.avgScore) : "#1e293b"}
        />
        <StatCard
          label={t("teacherAnalytics.stats.sessionsWithResults")}
          value={totals.sessionCount}
          sub={t("teacherAnalytics.stats.publishedSessions")}
          color="#7c3aed"
        />
      </div>

      <Card className="overflow-hidden">
        <Card.Header className="px-6 py-4 border-b border-gray-100">
          <div>
            <p className="font-semibold text-gray-800">
              {t("teacherAnalytics.table.title")}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {t("teacherAnalytics.table.subtitle")}
            </p>
          </div>
        </Card.Header>
        {sessions.length === 0 ? (
          <Card.Content className="px-6 py-12 text-center text-sm text-gray-400">
            {t("teacherAnalytics.table.empty")}
          </Card.Content>
        ) : (
          <Table>
            <Table.ScrollContainer>
              <Table.Content
                aria-label={t("teacherAnalytics.table.ariaLabel")}
                className="text-sm"
              >
                <Table.Header>
                  <Table.Column isRowHeader className="px-6">
                    {t("teacherAnalytics.table.colExam")}
                  </Table.Column>
                  <Table.Column className="px-4">
                    {t("teacherAnalytics.table.colSubmissions")}
                  </Table.Column>
                  <Table.Column className="px-4">
                    {t("teacherAnalytics.table.colAvgScore")}
                  </Table.Column>
                  <Table.Column className="px-4">
                    {t("teacherAnalytics.table.colRange")}
                  </Table.Column>
                  <Table.Column className="px-4 w-20" />
                </Table.Header>
                <Table.Body>
                  {sessions.map((session) => {
                    const thumbColor = thumbColorFromName(session.subjectName);
                    const label = subjectLabel(session.subjectName, session.grade, t);
                    const avg = session.avgScore;
                    const range =
                      session.minScore != null && session.maxScore != null
                        ? `${formatScore(session.minScore)}–${formatScore(session.maxScore)}`
                        : "—";

                    return (
                      <Table.Row
                        key={session.sessionId}
                        id={session.sessionId}
                        textValue={session.title}
                        className="cursor-pointer"
                        onAction={() => onSelectSession(session.sessionId)}
                      >
                        <Table.Cell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-sm"
                              style={{ background: thumbColor }}
                            >
                              {(session.subjectName ?? session.title).charAt(0)}
                            </div>
                            <div>
                              <div className="font-medium text-gray-800 text-sm">
                                {session.title}
                              </div>
                              <div className="text-xs text-gray-400 mt-0.5">
                                {label} ·{" "}
                                {t("teacherAnalytics.table.questionCount", {
                                  count: session.questionCount,
                                })}
                              </div>
                            </div>
                          </div>
                        </Table.Cell>
                        <Table.Cell className="px-4 py-4">
                          <span className="font-semibold text-gray-800">
                            {session.submittedCount}
                          </span>
                          <span className="text-gray-400"> / {session.startedCount}</span>
                        </Table.Cell>
                        <Table.Cell className="px-4 py-4">
                          {avg != null ? (
                            <span
                              className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                              style={{ color: scoreColor(avg), background: scoreBg(avg) }}
                            >
                              {formatScore(avg)}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </Table.Cell>
                        <Table.Cell className="px-4 py-4 text-xs text-gray-400">
                          {range}
                        </Table.Cell>
                        <Table.Cell className="px-4 py-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs font-semibold text-primary px-0 h-auto min-w-0 hover:bg-transparent hover:underline"
                            onPress={() => onSelectSession(session.sessionId)}
                          >
                            {t("teacherAnalytics.table.view")}
                          </Button>
                        </Table.Cell>
                      </Table.Row>
                    );
                  })}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        )}
      </Card>
    </div>
  );
};

import {
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";
import type {
  AnalyticsOverviewResponse,
  SessionAnalyticsDetail,
} from "../types/dtos/exam-analytics.dto";

export async function getAnalyticsOverview(): Promise<AnalyticsOverviewResponse> {
  const data = await axiosInstance.get(API_ENDPOINTS.EXAM_SESSIONS.ANALYTICS_OVERVIEW);
  return data as unknown as AnalyticsOverviewResponse;
}

export function useAnalyticsOverviewQuery(
  options?: Omit<
    UseQueryOptions<AnalyticsOverviewResponse, Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<AnalyticsOverviewResponse, Error> {
  return useQuery({
    queryKey: ["exam-analytics", "overview"],
    queryFn: getAnalyticsOverview,
    ...options,
  });
}

export async function getSessionAnalytics(
  sessionId: string,
): Promise<SessionAnalyticsDetail> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.EXAM_SESSIONS.ANALYTICS_BY_SESSION(sessionId),
  );
  return data as unknown as SessionAnalyticsDetail;
}

export function useSessionAnalyticsQuery(
  sessionId: string,
  options?: Omit<
    UseQueryOptions<SessionAnalyticsDetail, Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<SessionAnalyticsDetail, Error> {
  return useQuery({
    queryKey: ["exam-analytics", "session", sessionId],
    queryFn: () => getSessionAnalytics(sessionId),
    enabled: !!sessionId,
    ...options,
  });
}

import {
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";

export interface DauPoint {
  date: string;
  value: number;
}

export interface AdminAnalyticsOverview {
  totalUsers: number;
  teachers: number;
  students: number;
  dau: number;
  examCount: number;
  sessionCount: number;
  submissionCount: number;
}

export interface AdminDauChart {
  data: DauPoint[];
}

export interface AnalyticsMonthParams {
  year: number;
  month: number;
}

function buildMonthQuery({ year, month }: AnalyticsMonthParams): string {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  return `?${params.toString()}`;
}

export async function getAdminAnalyticsOverview(
  month: AnalyticsMonthParams,
): Promise<AdminAnalyticsOverview> {
  return axiosInstance.get(
    `${API_ENDPOINTS.ADMIN.ANALYTICS.OVERVIEW}${buildMonthQuery(month)}`,
  ) as unknown as Promise<AdminAnalyticsOverview>;
}

export function useAdminAnalyticsOverviewQuery(
  month: AnalyticsMonthParams,
  options?: Omit<
    UseQueryOptions<AdminAnalyticsOverview, Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<AdminAnalyticsOverview, Error> {
  return useQuery({
    queryKey: ["admin", "analytics", "overview", month.year, month.month],
    queryFn: () => getAdminAnalyticsOverview(month),
    ...options,
  });
}

export async function getAdminDauChart(
  month: AnalyticsMonthParams,
): Promise<AdminDauChart> {
  return axiosInstance.get(
    `${API_ENDPOINTS.ADMIN.ANALYTICS.DAU_CHART}${buildMonthQuery(month)}`,
  ) as unknown as Promise<AdminDauChart>;
}

export function useAdminDauChartQuery(
  month: AnalyticsMonthParams,
  options?: Omit<
    UseQueryOptions<AdminDauChart, Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<AdminDauChart, Error> {
  return useQuery({
    queryKey: ["admin", "analytics", "dau-chart", month.year, month.month],
    queryFn: () => getAdminDauChart(month),
    ...options,
  });
}

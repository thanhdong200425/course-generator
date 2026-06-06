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
  examToday: number;
  examThisWeek: number;
  examThisMonth: number;
}

export interface AdminDauChart {
  data: DauPoint[];
}

export type DauRange = "7d" | "30d" | "90d";

export async function getAdminAnalyticsOverview(): Promise<AdminAnalyticsOverview> {
  return axiosInstance.get(
    API_ENDPOINTS.ADMIN.ANALYTICS.OVERVIEW,
  ) as unknown as Promise<AdminAnalyticsOverview>;
}

export function useAdminAnalyticsOverviewQuery(
  options?: Omit<
    UseQueryOptions<AdminAnalyticsOverview, Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<AdminAnalyticsOverview, Error> {
  return useQuery({
    queryKey: ["admin", "analytics", "overview"],
    queryFn: getAdminAnalyticsOverview,
    ...options,
  });
}

export async function getAdminDauChart(range: DauRange): Promise<AdminDauChart> {
  return axiosInstance.get(
    `${API_ENDPOINTS.ADMIN.ANALYTICS.DAU_CHART}?range=${range}`,
  ) as unknown as Promise<AdminDauChart>;
}

export function useAdminDauChartQuery(
  range: DauRange,
  options?: Omit<
    UseQueryOptions<AdminDauChart, Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<AdminDauChart, Error> {
  return useQuery({
    queryKey: ["admin", "analytics", "dau-chart", range],
    queryFn: () => getAdminDauChart(range),
    ...options,
  });
}

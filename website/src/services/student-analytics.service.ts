import {
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import { axiosInstance } from '../api/axios.instance';
import { API_ENDPOINTS } from '../api/endpoints';
import type {
  StudentAnalyticsMetrics,
  StudentAnalyticsRange,
  StudentMyTestsResponse,
  StudentScoreHistoryResponse,
  StudentTestComparisonResponse,
  StudentTestResult,
} from '../types/dtos/student-analytics.dto';

export async function getStudentAnalyticsMetrics(
  range: StudentAnalyticsRange,
): Promise<StudentAnalyticsMetrics> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.STUDENT_ANALYTICS.METRICS,
    { params: { range } },
  );
  return data as unknown as StudentAnalyticsMetrics;
}

export function useStudentAnalyticsMetricsQuery(
  range: StudentAnalyticsRange,
  options?: Omit<
    UseQueryOptions<StudentAnalyticsMetrics, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<StudentAnalyticsMetrics, Error> {
  return useQuery({
    queryKey: ['student-analytics', 'metrics', range],
    queryFn: () => getStudentAnalyticsMetrics(range),
    ...options,
  });
}

export async function getStudentScoreHistory(): Promise<StudentScoreHistoryResponse> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.STUDENT_ANALYTICS.SCORE_HISTORY,
  );
  return data as unknown as StudentScoreHistoryResponse;
}

export function useStudentScoreHistoryQuery(
  options?: Omit<
    UseQueryOptions<StudentScoreHistoryResponse, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<StudentScoreHistoryResponse, Error> {
  return useQuery({
    queryKey: ['student-analytics', 'score-history'],
    queryFn: getStudentScoreHistory,
    ...options,
  });
}

export async function getStudentTestComparison(): Promise<StudentTestComparisonResponse> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.STUDENT_ANALYTICS.TEST_COMPARISON,
  );
  return data as unknown as StudentTestComparisonResponse;
}

export function useStudentTestComparisonQuery(
  options?: Omit<
    UseQueryOptions<StudentTestComparisonResponse, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<StudentTestComparisonResponse, Error> {
  return useQuery({
    queryKey: ['student-analytics', 'test-comparison'],
    queryFn: getStudentTestComparison,
    ...options,
  });
}

export async function getStudentMyTests(): Promise<StudentMyTestsResponse> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.STUDENT_ANALYTICS.MY_TESTS,
  );
  return data as unknown as StudentMyTestsResponse;
}

export function useStudentMyTestsQuery(
  options?: Omit<
    UseQueryOptions<StudentMyTestsResponse, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<StudentMyTestsResponse, Error> {
  return useQuery({
    queryKey: ['student-analytics', 'my-tests'],
    queryFn: getStudentMyTests,
    ...options,
  });
}

export async function getStudentTestResults(
  sessionId: string,
): Promise<StudentTestResult> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.STUDENT_ANALYTICS.MY_TEST_RESULTS(sessionId),
  );
  return data as unknown as StudentTestResult;
}

export function useStudentTestResultsQuery(
  sessionId: string,
  options?: Omit<
    UseQueryOptions<StudentTestResult, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<StudentTestResult, Error> {
  return useQuery({
    queryKey: ['student-analytics', 'test-results', sessionId],
    queryFn: () => getStudentTestResults(sessionId),
    enabled: !!sessionId,
    ...options,
  });
}

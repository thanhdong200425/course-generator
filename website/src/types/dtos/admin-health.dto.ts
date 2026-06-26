export type ServiceHealthStatus = 'ok' | 'down';

export interface AdminHealthResponseDto {
  checkedAt: string;
  services: {
    qdrant: ServiceHealthStatus;
    pipeline: ServiceHealthStatus;
  };
}

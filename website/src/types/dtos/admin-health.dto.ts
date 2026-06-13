export type ServiceHealthStatus = 'ok' | 'down';

export interface AdminHealthResponseDto {
  checkedAt: string;
  services: {
    postgresql: ServiceHealthStatus;
    qdrant: ServiceHealthStatus;
    pipeline: ServiceHealthStatus;
  };
}

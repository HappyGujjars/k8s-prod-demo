export type DependencyStatus = 'up' | 'down';

export interface HealthStatus {
  status: 'ok' | 'degraded';
  postgres: DependencyStatus;
  redis: DependencyStatus;
}

export interface IHealthService {
  checkReadiness(): Promise<HealthStatus>;
}

import { Activity, KeyRound, Server } from 'lucide-react';
import type { IApiTraceEntry, THealthData } from '../../types/user.schema';
import styles from './ApiInspectorPanel.module.scss';

export interface IApiInspectorPanelProps {
  apiBaseUrl: string;
  bearerToken: string;
  health: THealthData | null;
  traces: IApiTraceEntry[];
  onApiBaseUrlChange: (value: string) => void;
  onBearerTokenChange: (value: string) => void;
  onCheckHealth: () => void;
}

function getMethodClass(method: string): string {
  const map: Record<string, string> = {
    GET: styles.methodGET,
    POST: styles.methodPOST,
    PUT: styles.methodPUT,
    PATCH: styles.methodPATCH,
    DELETE: styles.methodDELETE,
  };
  return map[method] ?? '';
}

export function ApiInspectorPanel({
  apiBaseUrl,
  bearerToken,
  health,
  traces,
  onApiBaseUrlChange,
  onBearerTokenChange,
  onCheckHealth,
}: IApiInspectorPanelProps) {
  return (
    <section className="card">
      <div className={styles.inspectorHeader}>
        <div className={styles.inspectorTitle}>
          <Server size={16} />
          <h2>Istio &amp; API Gateway Controls</h2>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onCheckHealth}
        >
          <Activity size={14} />
          <span>Check /health</span>
        </button>
      </div>

      <div className={styles.inspectorGrid}>
        <label className="field">
          <span>API Base URL</span>
          <input
            type="text"
            className="mono"
            value={apiBaseUrl}
            onChange={(e) => onApiBaseUrlChange(e.target.value)}
            placeholder="/api"
          />
        </label>

        <label className="field">
          <span className={styles.tokenLabel}>
            <KeyRound size={12} />
            Optional JWT Bearer Token (for Istio Guard testing)
          </span>
          <input
            type="text"
            className="mono"
            value={bearerToken}
            onChange={(e) => onBearerTokenChange(e.target.value)}
            placeholder="Paste JWT token to test RequestAuthentication / AuthorizationPolicy"
          />
        </label>
      </div>

      <div className={styles.healthStrip}>
        <span className="pill-neutral">
          Postgres:{' '}
          <strong
            className={
              health?.postgres === 'up' ? 'text-success' : 'text-danger'
            }
          >
            {health?.postgres ?? 'unknown'}
          </strong>
        </span>
        <span className="pill-neutral">
          Redis:{' '}
          <strong
            className={health?.redis === 'up' ? 'text-success' : 'text-danger'}
          >
            {health?.redis ?? 'unknown'}
          </strong>
        </span>
      </div>

      <div className={styles.traceList}>
        <div className={styles.traceListTitle}>Recent HTTP Calls</div>
        {traces.length === 0 ? (
          <div className="muted-text">No requests captured yet.</div>
        ) : (
          traces.map((trace) => (
            <div key={trace.id} className={`${styles.traceItem} mono`}>
              <span
                className={`${styles.httpMethod} ${getMethodClass(trace.method)}`}
              >
                {trace.method}
              </span>
              <span className={styles.traceUrl}>{trace.url}</span>
              <span
                className={`${styles.statusPill} ${
                  trace.ok ? styles.statusOk : styles.statusFail
                }`}
              >
                {trace.status || 'ERR'}
              </span>
              <span className={styles.traceTime}>{trace.durationMs}ms</span>
              {trace.note && (
                <span className={styles.traceNote}>{trace.note}</span>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}

import { Database, RefreshCw, Zap } from 'lucide-react';
import type { TUserCountData } from '../../types/user.schema';
import styles from './RedisCountCard.module.scss';

export interface IRedisCountCardProps {
  countData: TUserCountData | null;
  loading: boolean;
  onRefresh: () => void;
}

export function RedisCountCard({
  countData,
  loading,
  onRefresh,
}: IRedisCountCardProps) {
  return (
    <section className={`card ${styles.redisCard}`}>
      <div className={styles.redisCardHeader}>
        <div className={`badge ${styles.badgeRedis}`}>
          <Zap size={14} />
          <span>Redis Live Counter</span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onRefresh}
          disabled={loading}
          title="Hit GET /userCount"
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          <span>Hit /userCount</span>
        </button>
      </div>

      <div className={styles.redisCountValue}>
        {countData ? countData.count : '—'}
      </div>

      <div className={styles.redisMeta}>
        <span>
          Key: <code>{countData?.key ?? 'users:total_count'}</code>
        </span>
        <span className={styles.sourcePill}>
          <Database size={12} />
          <span>source: {countData?.source ?? 'redis'}</span>
        </span>
      </div>
    </section>
  );
}

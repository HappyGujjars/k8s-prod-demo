export interface ICacheService {
  get(key: string): Promise<string | null>;
  set(key: string, value: string | number, ttlSeconds?: number): Promise<void>;
  setIfAbsent(key: string, value: string | number): Promise<boolean>;
  incr(key: string): Promise<number>;
  decr(key: string): Promise<number>;
  del(key: string): Promise<void>;
  ping(): Promise<boolean>;
}

/**
 * 请求结果轻量 LRU 缓存引擎
 * 支持 TTL 过期淘汰、容量上限 LRU 清理与命中率统计
 */

export interface CacheEntry<T> {
  value: T
  expiresAt: number
}

export interface CacheStats {
  size: number
  hits: number
  misses: number
  hitRatePct: number
}

export class BoundedTtlCache<T> {
  private readonly store = new Map<string, CacheEntry<T>>()
  private hits = 0
  private misses = 0
  private readonly maxSize: number
  private readonly defaultTtlMs: number

  constructor(maxSize = 64, defaultTtlMs = 60_000) {
    this.maxSize = Math.max(1, Math.floor(maxSize))
    this.defaultTtlMs = Math.max(100, Math.floor(defaultTtlMs))
  }

  get(key: string, now = Date.now()): T | undefined {
    const entry = this.store.get(key)
    if (!entry) {
      this.misses += 1
      return undefined
    }
    if (entry.expiresAt <= now) {
      this.store.delete(key)
      this.misses += 1
      return undefined
    }
    // 刷新 LRU 位置
    this.store.delete(key)
    this.store.set(key, entry)
    this.hits += 1
    return entry.value
  }

  set(key: string, value: T, ttlMs = this.defaultTtlMs, now = Date.now()): void {
    if (this.store.has(key)) {
      this.store.delete(key)
    } else if (this.store.size >= this.maxSize) {
      const oldestKey = this.store.keys().next().value
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey)
      }
    }
    this.store.set(key, { value, expiresAt: now + Math.max(1, ttlMs) })
  }

  stats(): CacheStats {
    const total = this.hits + this.misses
    return {
      size: this.store.size,
      hits: this.hits,
      misses: this.misses,
      hitRatePct: total === 0 ? 0 : Math.round((this.hits / total) * 100),
    }
  }
}

import {
    Hct,
    DynamicScheme,
    Variant
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'

/**
 * 32 位整數鍵值 LRU 緩存池
 */
export class IntegerHashLruCache<V> {
    private capacity: number
    private cache = new Map<number, V>()

    constructor(capacity: number = 256) {
        this.capacity = capacity
    }

    get(key: number): V | undefined {
        const value = this.cache.get(key)
        if (value !== undefined) {
            this.cache.delete(key)
            this.cache.set(key, value)
        }
        return value
    }

    set(key: number, value: V): void {
        if (this.cache.has(key)) {
            this.cache.delete(key)
        } else if (this.cache.size >= this.capacity) {
            const oldestKey = this.cache.keys().next().value
            if (oldestKey !== undefined) {
                this.cache.delete(oldestKey)
            }
        }
        this.cache.set(key, value)
    }

    clear(): void {
        this.cache.clear()
    }
}

/**
 * 二級色彩計算緩存系統 — 2025 版，鍵包含 variant/contrastLevel/specVersion
 */
export class TwoTierColorCache {
    private schemeCache = new IntegerHashLruCache<DynamicScheme>(64)
    private hctCache = new IntegerHashLruCache<number>(1024)

    static hashHct(hue: number, chroma: number, tone: number): number {
        const h = Math.round(hue) & 0x1ff
        const c = Math.round(chroma) & 0x7f
        const t = Math.round(tone) & 0x7f
        return ((h << 14) | (c << 7) | t) >>> 0
    }

    getHctArgb(hue: number, chroma: number, tone: number): number {
        const key = TwoTierColorCache.hashHct(hue, chroma, tone)
        const cached = this.hctCache.get(key)
        if (cached !== undefined) return cached
        const argb = Hct.from(hue, chroma, tone).toInt()
        this.hctCache.set(key, argb)
        return argb
    }

    getScheme(
        seedArgb: number,
        isDark: boolean,
        variant: Variant = Variant.TONAL_SPOT,
        contrastLevel: number = 0.0
    ): DynamicScheme {
        const variantHash = variant as unknown as number
        const contrastHash = Math.round(contrastLevel * 100) & 0xff
        const schemeKey = (seedArgb ^ (isDark ? 0x80000000 : 0) ^ (variantHash << 8) ^ contrastHash) >>> 0
        const cached = this.schemeCache.get(schemeKey)
        if (cached !== undefined) return cached

        const scheme = new DynamicScheme({
            sourceColorHct: Hct.fromInt(seedArgb),
            variant,
            isDark,
            contrastLevel,
            specVersion: '2025',
            platform: 'phone'
        } as unknown as ConstructorParameters<typeof DynamicScheme>[0])
        this.schemeCache.set(schemeKey, scheme)
        return scheme
    }
}

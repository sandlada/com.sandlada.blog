import { describe, it, expect } from 'vitest'
import { IntegerHashLruCache, TwoTierColorCache } from './integer-hash-lru.ts'

describe('IntegerHashLruCache & TwoTierColorCache (integer-hash-lru.ts)', () => {
    it('should evict least recently used item when reaching capacity', () => {
        const lru = new IntegerHashLruCache<string>(2)
        lru.set(10, 'A')
        lru.set(20, 'B')

        expect(lru.get(10)).toBe('A') // Refresh key 10

        lru.set(30, 'C') // Evicts key 20

        expect(lru.get(20)).toBeUndefined()
        expect(lru.get(10)).toBe('A')
        expect(lru.get(30)).toBe('C')

        lru.clear()
        expect(lru.get(10)).toBeUndefined()
    })

    it('should cache HCT ARGB and DynamicScheme instances across invocations', () => {
        const cache = new TwoTierColorCache()

        const argb1 = cache.getHctArgb(250, 48, 60)
        const argb2 = cache.getHctArgb(250, 48, 60)
        expect(argb1).toBe(argb2)

        const s1 = cache.getScheme(0xff6750a4, false)
        const s2 = cache.getScheme(0xff6750a4, false)
        expect(s1).toBe(s2)

        const dark = cache.getScheme(0xff6750a4, true)
        expect(dark.isDark).toBe(true)
    })
})

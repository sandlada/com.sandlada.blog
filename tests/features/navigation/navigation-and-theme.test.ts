import { describe, expect, it } from 'vitest'
import { NAVIGATION_LINKS } from '../../../src/features/navigation/model/navigation-links'
import { THEME_VARIANTS } from '../../../src/features/theme/model/theme-variants'

describe('NAVIGATION_LINKS', () => {
    it('defines unique hrefs with trailing slashes and non-empty labels', () => {
        const hrefs = NAVIGATION_LINKS.map((link) => link.href)
        expect(new Set(hrefs).size).toBe(NAVIGATION_LINKS.length)
        for (const link of NAVIGATION_LINKS) {
            expect(link.label.length).toBeGreaterThan(0)
            expect(link.href.endsWith('/')).toBe(true)
        }
    })
})

describe('THEME_VARIANTS', () => {
    it('defines all 9 Material 3 scheme variants with unique numeric IDs', () => {
        expect(THEME_VARIANTS).toHaveLength(9)
        const ids = THEME_VARIANTS.map(([id]) => id)
        expect(new Set(ids).size).toBe(9)
    })
})

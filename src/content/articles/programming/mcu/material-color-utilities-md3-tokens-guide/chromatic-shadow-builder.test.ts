import { describe, it, expect } from 'vitest'
import { ChromaticShadowBuilder } from './chromatic-shadow-builder.ts'

describe('ChromaticShadowBuilder (chromatic-shadow-builder.ts)', () => {
    it('should generate chromatic dual-layer shadow CSS declarations for levels 1 to 5', () => {
        const shadow1 = ChromaticShadowBuilder.buildElevationShadow(1, '--md-sys-color-primary')
        expect(shadow1).toContain('rgba(0, 0, 0, 0.15)')
        expect(shadow1).toContain('color-mix(in srgb, var(--md-sys-color-primary) 6%, transparent)')

        const shadow3 = ChromaticShadowBuilder.buildElevationShadow(3)
        expect(shadow3).toContain('rgba(0, 0, 0, 0.18)')
        expect(shadow3).toContain('8px 3px')

        const shadow5 = ChromaticShadowBuilder.buildElevationShadow(5)
        expect(shadow5).toContain('12px 6px')
    })

    it('should fallback to level 1 when given an unknown level', () => {
        const fallback = ChromaticShadowBuilder.buildElevationShadow(99)
        const shadow1 = ChromaticShadowBuilder.buildElevationShadow(1)
        expect(fallback).toBe(shadow1)
    })
})

import { describe, it, expect } from 'vitest'
import { argbFromHex } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { ColorHarmonizer } from './color-harmonizer.ts'

describe('ColorHarmonizer (color-harmonizer.ts)', () => {
    it('should harmonize design color towards source seed color using CAM16 vectors', () => {
        const designArgb = argbFromHex('#ff0000')
        const sourceArgb = argbFromHex('#0000ff')

        const harmonized = ColorHarmonizer.harmonize(designArgb, sourceArgb)
        expect(harmonized).not.toBe(designArgb)

        const inspect = ColorHarmonizer.inspectHarmonization('#ff0000', '#0000ff')
        expect(inspect.original.hex).toBe('#ff0000')
        expect(inspect.harmonized.hex).toMatch(/^#[0-9a-f]{6}$/i)
        expect(inspect.hueDelta).toBeGreaterThanOrEqual(0)
    })
})

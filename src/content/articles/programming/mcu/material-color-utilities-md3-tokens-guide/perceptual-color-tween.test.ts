import { describe, it, expect } from 'vitest'
import { Hct } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { PerceptualColorTween } from './perceptual-color-tween.ts'

describe('PerceptualColorTween (perceptual-color-tween.ts)', () => {
    it('should interpolate between HCT colors along the shortest hue angular path', () => {
        const hctA = Hct.from(10, 40, 30)
        const hctB = Hct.from(50, 60, 70)

        const interpolated = PerceptualColorTween.interpolateHct(hctA, hctB, 0.5)
        const resultHct = Hct.fromInt(interpolated)

        expect(resultHct.hue).toBeCloseTo(30, 0)
        expect(resultHct.tone).toBeCloseTo(50, 0)
    })

    it('should generate CSS transition rule string', () => {
        const rule = PerceptualColorTween.getCssTransitionRule('background-color', 350)
        expect(rule).toContain('background-color 350ms cubic-bezier')
    })
})

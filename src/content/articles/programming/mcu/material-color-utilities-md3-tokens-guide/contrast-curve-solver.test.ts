import { describe, it, expect } from 'vitest'
import { ContrastCurveSolver } from './contrast-curve-solver.ts'

describe('ContrastCurveSolver (contrast-curve-solver.ts)', () => {
    it('should interpolate contrast ratios across levels -1.0 to 1.0', () => {
        const curve = ContrastCurveSolver.createCurve(3, 4.5, 7, 11)

        expect(ContrastCurveSolver.getContrast(curve, -1.0)).toBe(3)
        expect(ContrastCurveSolver.getContrast(curve, 0.0)).toBe(4.5)
        expect(ContrastCurveSolver.getContrast(curve, 0.5)).toBe(7)
        expect(ContrastCurveSolver.getContrast(curve, 1.0)).toBe(11)
    })

    it('should resolve example ratios via getContrast', () => {
        const { atNormal, atMedium, atHigh } = ContrastCurveSolver.resolveExample()
        expect(atNormal).toBe(4.5)
        expect(atMedium).toBe(7)
        expect(atHigh).toBe(11)
    })
})

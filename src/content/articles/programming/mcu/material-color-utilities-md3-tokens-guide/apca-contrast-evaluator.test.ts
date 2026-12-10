import { describe, it, expect } from 'vitest'
import { argbFromHex } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { ApcaContrastEvaluator } from './apca-contrast-evaluator.ts'

describe('ApcaContrastEvaluator (apca-contrast-evaluator.ts)', () => {
    it('should compute APCA luminance correctly for white and black', () => {
        const white = argbFromHex('#ffffff')
        const black = argbFromHex('#000000')

        expect(ApcaContrastEvaluator.getApcaLuminance(white)).toBeCloseTo(1.0, 2)
        expect(ApcaContrastEvaluator.getApcaLuminance(black)).toBeCloseTo(0.0, 2)
    })

    it('should calculate Lc contrast value', () => {
        const white = argbFromHex('#ffffff')
        const black = argbFromHex('#000000')

        const lc = ApcaContrastEvaluator.calculateLc(black, white)
        expect(lc).toBeGreaterThan(90)
    })

    it('should verify compliance for given typography levels', () => {
        expect(ApcaContrastEvaluator.checkApcaCompliance('#000000', '#ffffff', 75)).toBe(true)
        expect(ApcaContrastEvaluator.checkApcaCompliance('#777777', '#888888', 60)).toBe(false)
    })
})

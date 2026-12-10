import { describe, it, expect } from 'vitest'
import { Hct, argbFromHex } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { CvdDefenseMatrix } from './cvd-defense-matrix.ts'

describe('CvdDefenseMatrix (cvd-defense-matrix.ts)', () => {
    it('should detect confusion risk in deuteranopia color confusion line', () => {
        const redHct = Hct.from(25, 50, 50)
        const greenHct = Hct.from(120, 50, 52)

        const risk = CvdDefenseMatrix.isConfusionRisk(redHct, greenHct, 'deutan')
        expect(risk).toBe(true)
    })

    it('should ensure tone distinction when risk is detected', () => {
        const redArgb = argbFromHex('#b3261e')
        const bgArgb = argbFromHex('#6750a4')

        const adjusted = CvdDefenseMatrix.ensureToneDistinction(redArgb, bgArgb, 40)
        const adjHct = Hct.fromInt(adjusted)
        const bgHct = Hct.fromInt(bgArgb)

        expect(Math.abs(adjHct.tone - bgHct.tone)).toBeGreaterThanOrEqual(39)
    })
})

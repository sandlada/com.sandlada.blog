import { describe, it, expect } from 'vitest'
import { Hct } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { ArgbBitwise, HctCoordinateSolver } from './hct-math-pipeline.ts'

describe('HCT Math Pipeline (hct-math-pipeline.ts)', () => {
    describe('ArgbBitwise', () => {
        it('should pack and extract ARGB channel values accurately', () => {
            const packed = ArgbBitwise.pack(200, 150, 100, 255)
            expect(ArgbBitwise.getAlpha(packed)).toBe(255)
            expect(ArgbBitwise.getRed(packed)).toBe(200)
            expect(ArgbBitwise.getGreen(packed)).toBe(150)
            expect(ArgbBitwise.getBlue(packed)).toBe(100)
        })

        it('should calculate sRGB linear luminance', () => {
            expect(ArgbBitwise.sRgbToLinear(0)).toBe(0)
            expect(ArgbBitwise.sRgbToLinear(255)).toBeCloseTo(1.0, 4)
        })
    })

    describe('HctCoordinateSolver', () => {
        it('should solve HCT coordinates and delta', () => {
            const hct = HctCoordinateSolver.solve(120, 48, 60)
            expect(hct.hue).toBeCloseTo(120, 0)
            expect(hct.tone).toBeCloseTo(60, 0)
            expect(HctCoordinateSolver.getToneDelta(40, 90)).toBe(50)
        })

        it('should verify contrast requirements', () => {
            expect(HctCoordinateSolver.meetsContrastLevel(10, 60, 'AA_4_5')).toBe(true)
            expect(HctCoordinateSolver.meetsContrastLevel(40, 60, 'AA_4_5')).toBe(false)
        })

        it('should clamp foreground tone depending on background', () => {
            expect(HctCoordinateSolver.clampForegroundTone(90, 50)).toBe(40)
            expect(HctCoordinateSolver.clampForegroundTone(20, 50)).toBe(70)
        })

        it('should convert HCT to modern CSS color formats', () => {
            const hct = Hct.from(250, 40, 70)
            const gamut = HctCoordinateSolver.toModernCssGamut(hct)
            expect(gamut.displayP3).toContain('color(display-p3')
            expect(gamut.oklch).toContain('oklch(')
        })
    })
})

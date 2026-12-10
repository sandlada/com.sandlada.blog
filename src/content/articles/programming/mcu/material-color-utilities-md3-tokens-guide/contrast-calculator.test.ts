import { describe, it, expect } from 'vitest'
import { ContrastCalculator } from './contrast-calculator.ts'

describe('ContrastCalculator (contrast-calculator.ts)', () => {
    it('should compute exact contrast ratio of tones', () => {
        const ratio = ContrastCalculator.ratioOfTones(10, 90)
        expect(ratio).toBeGreaterThan(4.5)
    })

    it('should calculate lighter and darker tones satisfying target ratio', () => {
        const lighter = ContrastCalculator.lighter(40, 4.5)
        expect(lighter).toBeGreaterThan(40)

        const darker = ContrastCalculator.darker(80, 4.5)
        expect(darker).toBeLessThan(80)

        const lighterUnsafe = ContrastCalculator.lighterUnsafe(95, 10.0)
        expect(lighterUnsafe).toBe(100)

        const darkerUnsafe = ContrastCalculator.darkerUnsafe(5, 10.0)
        expect(darkerUnsafe).toBe(0)
    })
})

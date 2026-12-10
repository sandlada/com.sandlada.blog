import { describe, it, expect } from 'vitest'
import { Hct } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { TemperatureAnalogous } from './temperature-analogous.ts'

describe('TemperatureAnalogous (temperature-analogous.ts)', () => {
    const seed = Hct.from(30, 60, 50)

    it('should derive analogous colors array from input HCT', () => {
        const analogous = TemperatureAnalogous.analogous(seed, 4)
        expect(analogous.length).toBe(4)
        expect(analogous[0]!.hue).toBeGreaterThanOrEqual(0)
    })

    it('should calculate complementary color across the temperature circle', () => {
        const complement = TemperatureAnalogous.complement(seed)
        expect(complement).toBeDefined()
        expect(complement.hue).not.toBe(seed.hue)
    })

    it('should calculate raw and relative temperature values', () => {
        const raw = TemperatureAnalogous.rawTemperature(seed)
        expect(raw).toBeTypeOf('number')

        const rel = TemperatureAnalogous.relativeTemperature(seed)
        expect(rel).toBeGreaterThanOrEqual(0)
        expect(rel).toBeLessThanOrEqual(1)
    })
})

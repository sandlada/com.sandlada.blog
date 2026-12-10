import { describe, it, expect } from 'vitest'
import { CustomTonalPaletteBuilder } from './custom-tonal-palette.ts'

describe('CustomTonalPaletteBuilder (custom-tonal-palette.ts)', () => {
    it('should build standard TonalPalette from hue and chroma', () => {
        const palette = CustomTonalPaletteBuilder.fromHueAndChroma(250, 48)
        expect(palette.tone(40)).toBeTypeOf('number')
    })

    it('should build standard TonalPalette from hex', () => {
        const palette = CustomTonalPaletteBuilder.fromHex('#6750a4')
        expect(palette.tone(40)).toBeTypeOf('number')
    })

    it('should build brand palette with custom tone overrides', () => {
        const brand = CustomTonalPaletteBuilder.createBrandPalette({
            hue: 240,
            chroma: 40,
            overrides: [{ tone: 50, hex: '#abcdef' }]
        })

        expect(brand.getToneHex(50).toLowerCase()).toBe('#abcdef')
        expect(brand.getToneHex(10)).toMatch(/^#[0-9a-f]{6}$/i)
    })
})

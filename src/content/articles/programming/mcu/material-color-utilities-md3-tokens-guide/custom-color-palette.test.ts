import { describe, it, expect } from 'vitest'
import { CustomColorPaletteDeriver } from './custom-color-palette.ts'

describe('CustomColorPaletteDeriver (custom-color-palette.ts)', () => {
    it('should derive custom color roles with blending enabled', () => {
        const result = CustomColorPaletteDeriver.deriveCustomColor(
            { name: 'success', valueHex: '#4caf50', blend: true },
            '#6750a4'
        )

        expect(result.name).toBe('success')
        expect(result.light.color).toMatch(/^#[0-9a-f]{6}$/i)
        expect(result.light.onColor).toMatch(/^#[0-9a-f]{6}$/i)
        expect(result.light.colorContainer).toMatch(/^#[0-9a-f]{6}$/i)
        expect(result.light.onColorContainer).toMatch(/^#[0-9a-f]{6}$/i)
        expect(result.dark.color).toMatch(/^#[0-9a-f]{6}$/i)
        expect(result.dark.onColor).toMatch(/^#[0-9a-f]{6}$/i)
    })

    it('should derive custom color roles without blending when blend is false', () => {
        const result = CustomColorPaletteDeriver.deriveCustomColor(
            { name: 'danger', valueHex: '#e91e63', blend: false },
            '#6750a4'
        )

        expect(result.name).toBe('danger')
        expect(result.light.color).toBeDefined()
    })
})

import { describe, it, expect } from 'vitest'
import { argbFromHex } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { StateLayerGenerator } from './state-layer-generator.ts'

describe('StateLayerGenerator (state-layer-generator.ts)', () => {
    it('should generate CSS color-mix rules for hover, focus, pressed, dragged states', () => {
        const hoverRule = StateLayerGenerator.generateCssMixRule('--md-sys-color-primary', 'hover')
        expect(hoverRule).toBe('color-mix(in srgb, var(--md-sys-color-primary) 8%, transparent)')

        const focusRule = StateLayerGenerator.generateCssMixRule('--md-sys-color-primary', 'focus')
        expect(focusRule).toBe('color-mix(in srgb, var(--md-sys-color-primary) 10%, transparent)')

        const draggedRule = StateLayerGenerator.generateCssMixRule('--md-sys-color-primary', 'dragged')
        expect(draggedRule).toBe('color-mix(in srgb, var(--md-sys-color-primary) 16%, transparent)')
    })

    it('should perform compile-time state blending on background ARGB', () => {
        const bg = argbFromHex('#ffffff')
        const fg = argbFromHex('#000000')
        const blended = StateLayerGenerator.blendStateArgb(bg, fg, 0.1)

        expect(blended).not.toBe(bg)
        expect(blended).not.toBe(fg)
    })
})

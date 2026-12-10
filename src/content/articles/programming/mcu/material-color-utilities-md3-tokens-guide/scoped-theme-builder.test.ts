import { describe, it, expect } from 'vitest'
import { Hct, DynamicScheme, Variant } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { ScopedThemeBuilder } from './scoped-theme-builder.ts'

describe('ScopedThemeBuilder (scoped-theme-builder.ts)', () => {
    it('should generate scoped theme CSS declarations for given selector and custom prefix', () => {
        const scheme = new DynamicScheme({
            sourceColorHct: Hct.from(250, 48, 60),
            variant: Variant.TONAL_SPOT,
            isDark: false,
            contrastLevel: 0.0
        })

        const css = ScopedThemeBuilder.buildScopeCss(scheme, '.widget-card', '--widget')

        expect(css).toContain('.widget-card {')
        expect(css).toContain('--widget-primary:')
        expect(css).toContain('--widget-surface:')
        expect(css).toContain('--widget-on-surface:')
    })
})

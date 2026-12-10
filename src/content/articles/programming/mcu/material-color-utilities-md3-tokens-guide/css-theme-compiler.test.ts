import { describe, it, expect } from 'vitest'
import { Hct, DynamicScheme, Variant } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { CssThemeCompiler } from './css-theme-compiler.ts'

describe('CssThemeCompiler (css-theme-compiler.ts)', () => {
    const scheme = new DynamicScheme({
        sourceColorHct: Hct.from(250, 48, 60),
        variant: Variant.TONAL_SPOT,
        isDark: false,
        contrastLevel: 0.0
    })

    it('should compile scheme into CSS custom properties with Display P3 support', () => {
        const css = CssThemeCompiler.compile(scheme, { selector: ':root', includeDisplayP3: true })

        expect(css).toContain(':root {')
        expect(css).toContain('--md-sys-color-primary:')
        expect(css).toContain('--md-sys-color-surface:')
        expect(css).toContain('@supports (color: color(display-p3 1 1 1))')
    })

    it('should omit Display P3 block when includeDisplayP3 is false', () => {
        const css = CssThemeCompiler.compile(scheme, { selector: '.my-theme', includeDisplayP3: false })

        expect(css).toContain('.my-theme {')
        expect(css).not.toContain('@supports (color: color(display-p3 1 1 1))')
    })
})

import { describe, it, expect } from 'vitest'
import { Hct, DynamicScheme, Variant } from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { ElevationThemeMatrix } from './elevation-theme-matrix.ts'

describe('ElevationThemeMatrix (elevation-theme-matrix.ts)', () => {
    it('should expose light and dark tone steps', () => {
        expect(ElevationThemeMatrix.LIGHT_TONE_STEPS.level0).toBe(98)
        expect(ElevationThemeMatrix.DARK_TONE_STEPS.level0).toBe(6)
    })

    it('should resolve 5-level surface container colors from scheme', () => {
        const scheme = new DynamicScheme({
            sourceColorHct: Hct.from(250, 48, 60),
            variant: Variant.TONAL_SPOT,
            isDark: false,
            contrastLevel: 0.0
        })

        const containers = ElevationThemeMatrix.resolveSurfaceContainers(scheme)

        expect(containers.surfaceContainerLowest).toMatch(/^#[0-9a-f]{6}$/i)
        expect(containers.surfaceContainerLow).toMatch(/^#[0-9a-f]{6}$/i)
        expect(containers.surfaceContainer).toMatch(/^#[0-9a-f]{6}$/i)
        expect(containers.surfaceContainerHigh).toMatch(/^#[0-9a-f]{6}$/i)
        expect(containers.surfaceContainerHighest).toMatch(/^#[0-9a-f]{6}$/i)
    })
})

import { describe, it, expect } from 'vitest'
import {
    Hct,
    DynamicScheme,
    Variant
} from 'https://esm.sh/@material/material-color-utilities@0.4.0'
import { DynamicColorDagEvaluator } from './dynamic-color-dag.ts'

describe('DynamicColorDagEvaluator (dynamic-color-dag.ts)', () => {
    const scheme = new DynamicScheme({
        sourceColorHct: Hct.from(250, 48, 60),
        variant: Variant.TONAL_SPOT,
        isDark: false,
        contrastLevel: 0.0,
        specVersion: '2025',
        platform: 'phone'
    } as unknown as ConstructorParameters<typeof DynamicScheme>[0])

    it('should evaluate individual DynamicColor node to ARGB and HCT', () => {
        const primary = (scheme as unknown as { colors: { primary(): import('https://esm.sh/@material/material-color-utilities@0.4.0').DynamicColor } }).colors.primary()
        const argb = DynamicColorDagEvaluator.evaluateNode(primary, scheme)
        expect(argb).toBeTypeOf('number')

        const hct = DynamicColorDagEvaluator.evaluateHct(primary, scheme)
        expect(hct.hue).toBeGreaterThanOrEqual(0)
    })

    it('should evaluate 5-level surface container system and core roles', () => {
        const roles = DynamicColorDagEvaluator.evaluateSchemeSurfaceRoles(scheme)

        expect(roles.surface).toMatch(/^#[0-9a-f]{6}$/i)
        expect(roles.surfaceDim).toMatch(/^#[0-9a-f]{6}$/i)
        expect(roles.surfaceBright).toMatch(/^#[0-9a-f]{6}$/i)
        expect(roles.surfaceContainerLowest).toMatch(/^#[0-9a-f]{6}$/i)
        expect(roles.surfaceContainer).toMatch(/^#[0-9a-f]{6}$/i)
        expect(roles.surfaceContainerHighest).toMatch(/^#[0-9a-f]{6}$/i)
        expect(roles.primary).toMatch(/^#[0-9a-f]{6}$/i)
        expect(roles.onPrimary).toMatch(/^#[0-9a-f]{6}$/i)
    })
})
